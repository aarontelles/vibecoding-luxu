"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { User, SupabaseClient } from "@supabase/supabase-js";

export default function AdminNavBar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const supabaseRef = useRef<SupabaseClient | null>(null);
  if (!supabaseRef.current) supabaseRef.current = createSupabaseBrowserClient();
  const supabase = supabaseRef.current;

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, [supabase]);

  const isUsers = pathname === "/admin/users";
  const isProperties = pathname === "/admin/properties" || pathname === "/admin";

  const currentEmail = user?.email || userEmail;
  const avatarUrl =
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    (currentEmail
      ? `https://ui-avatars.com/api/?name=${encodeURIComponent(
          user?.user_metadata?.full_name || currentEmail.split("@")[0]
        )}&background=006655&color=fff`
      : null);

  const routeLabel = isUsers ? "Directorio de Usuarios" : "Gestión de Propiedades";
  const routePath = isUsers ? "Admin / Users" : "Admin / Properties";

  async function handleSignOut() {
    setIsProfileMenuOpen(false);
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="bg-card-white border-b border-nordic/5 px-4 sm:px-6 lg:px-8 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        {/* Left: Logo & Navigation Links */}
        <div className="flex items-center gap-6 md:gap-12">
          {/* Logo matching exact HTML design template */}
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <span className="material-symbols-outlined text-primary text-2xl">apartment</span>
            <span className="font-bold text-lg text-nordic tracking-tight">LuxeEstate</span>
          </Link>

          {/* Route Breadcrumb Badge */}
          <div className="hidden sm:flex items-center gap-2 pl-4 border-l border-nordic/10">
            <span className="text-xs font-semibold text-primary bg-primary/10 px-2.5 py-1 rounded-md flex items-center gap-1.5">
              <span className="material-symbols-outlined text-sm">explore</span>
              <span>{routePath}</span>
            </span>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex space-x-8">
            <Link
              href="/admin/properties"
              className={`px-1 py-2 text-sm font-medium transition-colors ${
                isProperties
                  ? "text-primary border-b-2 border-primary font-medium"
                  : "text-nordic/60 hover:text-primary"
              }`}
            >
              Listings
            </Link>
            <Link
              href="/admin/users"
              className={`px-1 py-2 text-sm font-medium transition-colors ${
                isUsers
                  ? "text-primary border-b-2 border-primary font-medium"
                  : "text-nordic/60 hover:text-primary"
              }`}
            >
              Users
            </Link>
          </div>
        </div>

        {/* Right Actions & Profile Menu */}
        <div className="flex items-center gap-4">
          <button className="text-nordic/60 hover:text-primary transition-colors cursor-pointer" title="Search">
            <span className="material-symbols-outlined text-xl">search</span>
          </button>
          <button className="text-nordic/60 hover:text-primary transition-colors relative cursor-pointer" title="Notifications">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
          </button>

          {/* User Profile Avatar Dropdown */}
          <div className="relative pl-2 border-l border-nordic/10">
            <button
              onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
              className="flex items-center gap-2 group cursor-pointer focus:outline-none"
              title="Menú de perfil"
            >
              <div className="h-8 w-8 rounded-full bg-nordic/10 overflow-hidden ring-1 ring-nordic/10 group-hover:ring-primary transition-all flex items-center justify-center">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={avatarUrl} alt="Avatar de usuario" className="h-full w-full object-cover" />
                ) : (
                  <span className="material-symbols-outlined text-nordic/60 text-lg">person</span>
                )}
              </div>
              <span className="material-symbols-outlined text-nordic/40 group-hover:text-primary text-base transition-colors hidden sm:inline-block">
                {isProfileMenuOpen ? "expand_less" : "expand_more"}
              </span>
            </button>

            {/* Profile Dropdown */}
            {isProfileMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#152e2a] rounded-xl shadow-dropdown border border-nordic/10 dark:border-primary/20 py-2 z-50 animate-fade-in origin-top-right">
                <div className="px-4 py-3 border-b border-gray-100 dark:border-primary/10">
                  <p className="text-xs font-semibold text-nordic dark:text-white truncate">
                    {user?.user_metadata?.full_name || user?.user_metadata?.name || "Administrador"}
                  </p>
                  <p className="text-xs text-nordic/60 dark:text-gray-400 truncate mt-0.5">
                    {currentEmail}
                  </p>
                  <div className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded">
                    <span className="material-symbols-outlined text-xs">location_on</span>
                    {routeLabel}
                  </div>
                </div>

                <div className="py-1">
                  <Link
                    href="/"
                    onClick={() => setIsProfileMenuOpen(false)}
                    className="flex items-center gap-2 px-4 py-2 text-xs font-medium text-nordic/80 dark:text-gray-300 hover:bg-primary/5 hover:text-primary transition-colors"
                  >
                    <span className="material-symbols-outlined text-base">home</span>
                    Volver al sitio principal
                  </Link>

                  <div className="my-1 border-t border-gray-100 dark:border-primary/10" />

                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 w-full text-left px-4 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-base">logout</span>
                    Cerrar sesión
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
