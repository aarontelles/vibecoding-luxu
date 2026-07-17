import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * proxy.ts — Next.js 16
 *
 * Protege /admin verificando el rol del usuario con doble estrategia:
 * 1. Primero lee app_metadata.role del JWT (disponible si el Custom JWT Hook está activo).
 * 2. Si no hay rol en el JWT, consulta la tabla user_roles directamente (fallback).
 */
export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Verificar sesión contra los servidores de Supabase
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;

  // DEBUG — eliminar después de resolver el problema
  if (pathname.startsWith("/admin")) {
    const allCookies = request.cookies.getAll().map((c) => c.name);
    console.log("[proxy] pathname:", pathname);
    console.log("[proxy] cookies presentes:", allCookies);
    console.log("[proxy] getUser error:", userError?.message ?? "ninguno");
    console.log("[proxy] user id:", user?.id ?? "null");
    console.log("[proxy] app_metadata:", JSON.stringify(user?.app_metadata));

    if (user) {
      const { data: roleData, error: roleError } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .single();
      console.log("[proxy] user_roles query → role:", roleData?.role ?? "null", "error:", roleError?.message ?? "ninguno");
    }
  }

  if (pathname.startsWith("/admin")) {
    // Sin sesión → redirigir a /login
    if (!user) {
      const loginUrl = new URL("/login", request.url);
      loginUrl.searchParams.set("redirectTo", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Estrategia 1: leer rol desde app_metadata del JWT (hook activo)
    let role = (user.app_metadata as { role?: string } | undefined)?.role;

    // Estrategia 2: si no hay rol en el JWT, consultar user_roles directamente
    if (!role) {
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .single();
      role = data?.role ?? undefined;
    }

    if (role !== "admin") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|auth/callback|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
