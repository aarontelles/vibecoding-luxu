"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import LanguageSwitcher from "./LanguageSwitcher";
import { useTranslation } from "./TranslationsProvider";
import { createSupabaseBrowserClient } from "@/lib/supabase-browser";
import type { User, SupabaseClient } from "@supabase/supabase-js";

export default function NavBar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const { locale, t } = useTranslation();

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

  useEffect(() => {
    if (!user) {
      setIsAdmin(false);
      return;
    }

    // Estrategia 1: rol en app_metadata del JWT
    const jwtRole = (user.app_metadata as { role?: string } | undefined)?.role;
    if (jwtRole === "admin") {
      setIsAdmin(true);
      return;
    }

    // Estrategia 2: fallback consulta RPC get_user_role
    async function checkAdminRole() {
      try {
        const { data, error } = await supabase.rpc("get_user_role", {
          user_uuid: user!.id,
        });

        if (!error && data === "admin") {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
      } catch {
        setIsAdmin(false);
      }
    }

    checkAdminRole();
  }, [user, supabase]);

  return (
    <nav className="sticky top-0 z-50 bg-background-light/95 backdrop-blur-md border-b border-nordic-dark/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-nordic-dark flex items-center justify-center">
              <span className="material-icons text-white text-lg">apartment</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-nordic-dark">
              LuxeEstate
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center space-x-8">
            <a className="text-mosque font-medium text-sm border-b-2 border-mosque px-1 py-1" href="#">
              {t('nav.buy')}
            </a>
            <a
              className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all"
              href="#"
            >
              {t('nav.rent')}
            </a>
            <a
              className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all"
              href="#"
            >
              {t('nav.sell')}
            </a>
            <a
              className="text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all"
              href="#"
            >
              {t('nav.saved')}
            </a>
            {/* Direct Admin Button in Desktop Nav if Admin */}
            {isAdmin && (
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-mosque/10 text-mosque font-semibold text-xs border border-mosque/20 hover:bg-mosque hover:text-white transition-all shadow-sm"
              >
                <span className="material-icons text-sm">admin_panel_settings</span>
                Panel Admin
              </Link>
            )}
          </div>

          {/* Right Actions */}
          <div className="flex items-center space-x-6">
            <button className="text-nordic-dark hover:text-mosque transition-colors cursor-pointer">
              <span className="material-icons">search</span>
            </button>
            <button className="text-nordic-dark hover:text-mosque transition-colors relative cursor-pointer">
              <span className="material-icons">notifications_none</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-background-light"></span>
            </button>
            <LanguageSwitcher currentLocale={locale} />
            <div className="pl-2 border-l border-nordic-dark/10 ml-2 relative">
              {user ? (
                <div className="relative">
                  <button
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                    title="Profile Menu"
                  >
                    <div className="w-9 h-9 rounded-full bg-gray-200 overflow-hidden ring-2 ring-transparent hover:ring-mosque transition-all">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        alt="Profile"
                        className="w-full h-full object-cover"
                        src={
                          user.user_metadata?.avatar_url ||
                          user.user_metadata?.picture ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(user.email || "User")}&background=006655&color=fff`
                        }
                      />
                    </div>
                  </button>
                  {isProfileMenuOpen && (
                    <div className="absolute right-0 mt-2 w-52 bg-white dark:bg-[#152e2a] rounded-xl shadow-soft border border-gray-100 dark:border-mosque/20 py-2 z-50">
                      {isAdmin && (
                        <Link
                          href="/admin"
                          onClick={() => setIsProfileMenuOpen(false)}
                          className="flex items-center gap-2 w-full px-4 py-2 text-sm font-semibold text-mosque hover:bg-mosque/10 transition-colors"
                        >
                          <span className="material-icons text-base">admin_panel_settings</span>
                          Panel Admin
                        </Link>
                      )}
                      {isAdmin && <div className="my-1 border-t border-gray-100 dark:border-mosque/10" />}
                      <button
                        onClick={async () => {
                          setIsProfileMenuOpen(false);
                          await supabase.auth.signOut();
                        }}
                        className="w-full text-left px-4 py-2 text-sm font-medium text-nordic-dark dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-mosque/10 transition-colors cursor-pointer"
                      >
                        {t('nav.signOut')}
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="text-sm font-medium text-white bg-mosque hover:bg-[#004d40] px-4 py-2 rounded-lg transition-colors shadow-soft hover:shadow-soft-hover whitespace-nowrap"
                >
                  {t('nav.signIn')}
                </Link>
              )}
            </div>
            {/* Mobile menu button */}
            <button
              className="md:hidden ml-2 text-nordic-dark hover:text-mosque transition-colors cursor-pointer"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <span className="material-icons">{isMobileMenuOpen ? 'close' : 'menu'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div
        className={`md:hidden border-t border-nordic-dark/5 bg-background-light overflow-hidden transition-all duration-300 ${
          isMobileMenuOpen ? "h-auto py-2" : "h-0 py-0"
        }`}
      >
        <div className="px-4 space-y-1">
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-base font-semibold text-mosque bg-mosque/15"
            >
              <span className="material-icons text-base">admin_panel_settings</span>
              Panel Admin
            </Link>
          )}
          <a className="block px-3 py-2 rounded-md text-base font-medium text-mosque bg-mosque/10" href="#">
            {t('nav.buy')}
          </a>
          <a className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5" href="#">
            {t('nav.rent')}
          </a>
          <a className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5" href="#">
            {t('nav.sell')}
          </a>
          <a className="block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5" href="#">
            {t('nav.saved')}
          </a>
        </div>
      </div>
    </nav>
  );
}
