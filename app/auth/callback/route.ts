import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Callback handler para OAuth (Google, GitHub, etc.)
 *
 * Supabase redirige aquí con ?code=... después del login social.
 * Este route handler intercambia el código por una sesión y la guarda
 * en cookies HTTP — de esta forma el proxy y los Server Components
 * pueden leerla correctamente.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const redirectTo = searchParams.get("redirectTo") ?? "/";

  if (code) {
    const cookieStore = await cookies();

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll();
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          },
        },
      }
    );

    const { error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error) {
      // Redirigir al destino original (o al home)
      return NextResponse.redirect(new URL(redirectTo, origin));
    }

    console.error("Error exchanging OAuth code:", error.message);
  }

  // Si algo salió mal, redirigir al login
  return NextResponse.redirect(new URL("/login?error=auth_callback", origin));
}
