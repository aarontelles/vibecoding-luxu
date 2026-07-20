import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";
import AdminNavBar from "@/components/admin/AdminNavBar";

/**
 * Admin Layout — Segunda capa de seguridad server-side.
 * Misma estrategia doble que el proxy:
 * 1. Verifica app_metadata.role del JWT (si hook está activo).
 * 2. Fallback: consulta user_roles directamente.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Estrategia 1: rol en JWT
  let role = (user.app_metadata as { role?: string } | undefined)?.role;

  // Estrategia 2: fallback a tabla user_roles
  if (!role) {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .single();
    role = data?.role ?? undefined;
  }

  if (role !== "admin") redirect("/");

  return (
    <div className="bg-background-light dark:bg-background-dark text-nordic dark:text-gray-100 font-display min-h-screen flex flex-col antialiased">
      <AdminNavBar userEmail={user.email} />
      {children}
    </div>
  );
}
