import "server-only";
import { supabase, createServiceClient, type DbUserRole } from "./supabase";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  avatarUrl: string | null;
  role: "user" | "admin";
  createdAt: string;
  lastSignIn: string | null;
};

export function isServiceKeyConfigured(): boolean {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return !!key && key !== "your-service-role-key-here" && key.trim() !== "";
}

/** Obtiene todos los usuarios autenticados junto con sus roles */
export async function getAdminUsers(): Promise<AdminUser[]> {
  try {
    const { data: rpcData, error: rpcError } = await supabase.rpc("get_admin_users");
    if (!rpcError && rpcData && Array.isArray(rpcData) && rpcData.length > 0) {
      return rpcData.map((u: Record<string, unknown>) => ({
        id: String(u.id),
        email: String(u.email ?? ""),
        name: String(u.name || (u.email as string)?.split("@")[0] || "Usuario"),
        avatarUrl: u.avatar_url ? String(u.avatar_url) : null,
        role: (u.role === "admin" ? "admin" : "user") as "admin" | "user",
        createdAt: String(u.created_at),
        lastSignIn: u.last_sign_in_at ? String(u.last_sign_in_at) : null,
      }));
    }
  } catch (err) {
    console.warn("RPC get_admin_users fetch error, falling back to service key:", err);
  }

  if (!isServiceKeyConfigured()) {
    console.warn("SUPABASE_SERVICE_ROLE_KEY is not configured.");
    return [];
  }
  const service = createServiceClient();

  // 1. Traer todos los usuarios de Supabase Auth
  const { data: authData, error: authError } =
    await service.auth.admin.listUsers({ perPage: 1000 });

  if (authError) {
    console.error("Error fetching auth users:", authError);
    return [];
  }

  // 2. Traer todos los roles existentes
  const { data: rolesData, error: rolesError } = await service
    .from("user_roles")
    .select("*");

  if (rolesError) {
    console.error("Error fetching user_roles:", rolesError);
  }

  const rolesMap = new Map<string, DbUserRole["role"]>();
  if (rolesData) {
    for (const r of rolesData as DbUserRole[]) {
      rolesMap.set(r.user_id, r.role);
    }
  }

  return authData.users.map((u) => ({
    id: u.id,
    email: u.email ?? "",
    name:
      (u.user_metadata?.full_name as string) ||
      (u.user_metadata?.name as string) ||
      u.email?.split("@")[0] ||
      "Usuario",
    avatarUrl: (u.user_metadata?.avatar_url as string) || null,
    role: rolesMap.get(u.id) ?? "user",
    createdAt: u.created_at,
    lastSignIn: u.last_sign_in_at ?? null,
  }));
}

/** Actualiza el rol de un usuario en user_roles y en app_metadata (JWT claim) */
export async function updateUserRole(
  userId: string,
  role: "user" | "admin"
): Promise<{ error: string | null }> {
  try {
    const { error: rpcError } = await supabase.rpc("update_admin_user_role", {
      target_user_id: userId,
      new_role: role,
    });
    if (rpcError) {
      console.warn("RPC update_admin_user_role error:", rpcError);
    }
  } catch (err) {
    console.warn("RPC update_admin_user_role exception:", err);
  }

  if (isServiceKeyConfigured()) {
    const service = createServiceClient();
    await service
      .from("user_roles")
      .upsert({ user_id: userId, role }, { onConflict: "user_id" });

    try {
      await service.auth.admin.updateUserById(userId, {
        app_metadata: { role },
      });
    } catch {
      // Ignorar si se prefiere RPC
    }
  }

  return { error: null };
}
