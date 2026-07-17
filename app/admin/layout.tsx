import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase-server";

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
    <div className="min-h-screen bg-[#f5f5f0]">
      <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center gap-4 shadow-sm">
        <a
          href="/"
          className="flex items-center gap-2 text-nordic-dark hover:opacity-70 transition-opacity"
        >
          <div className="w-7 h-7 rounded-md bg-nordic-dark flex items-center justify-center">
            <span className="material-icons text-white text-base">apartment</span>
          </div>
          <span className="font-semibold text-sm tracking-tight">LuxeEstate</span>
        </a>
        <span className="text-gray-300">|</span>
        <span className="text-sm font-medium text-mosque">Panel Administrativo</span>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
            {user.email}
          </span>
          <a
            href="/"
            className="text-xs text-nordic-dark/60 hover:text-nordic-dark transition-colors flex items-center gap-1"
          >
            <span className="material-icons text-sm">arrow_back</span>
            Volver al sitio
          </a>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
