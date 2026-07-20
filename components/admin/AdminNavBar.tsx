"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AdminNavBar({ userEmail }: { userEmail?: string }) {
  const pathname = usePathname();

  const isUsers = pathname === "/admin/users";
  const isProperties = pathname === "/admin/properties" || pathname === "/admin";

  return (
    <nav className="bg-card-white border-b border-nordic/5 px-4 sm:px-6 lg:px-8 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto flex items-center justify-between h-16">
        <div className="flex items-center gap-12">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-2xl">apartment</span>
            <span className="font-bold text-lg text-nordic tracking-tight">LuxeEstate</span>
          </Link>
          <div className="hidden md:flex space-x-8">
            <Link
              href="/admin/properties"
              className={`px-1 py-2 text-sm font-medium transition-colors ${
                isProperties
                  ? "text-primary border-b-2 border-primary"
                  : "text-nordic/60 hover:text-primary"
              }`}
            >
              Listings
            </Link>
            <Link
              href="/admin/users"
              className={`px-1 py-2 text-sm font-medium transition-colors ${
                isUsers
                  ? "text-primary border-b-2 border-primary"
                  : "text-nordic/60 hover:text-primary"
              }`}
            >
              Users
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <button className="text-nordic/60 hover:text-primary transition-colors" title="Search">
            <span className="material-symbols-outlined text-xl">search</span>
          </button>
          <button className="text-nordic/60 hover:text-primary transition-colors relative" title="Notifications">
            <span className="material-symbols-outlined text-xl">notifications</span>
            <span className="absolute top-0 right-0 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-white"></span>
          </button>
          
          <div className="flex items-center gap-2 ml-2">
            {userEmail && (
              <span className="hidden sm:inline-block text-xs font-medium text-nordic/60 bg-nordic/5 px-2.5 py-1 rounded-full">
                {userEmail}
              </span>
            )}
            <Link href="/" className="h-8 w-8 rounded-full bg-nordic/10 flex items-center justify-center overflow-hidden border border-nordic/10 hover:ring-2 hover:ring-primary/20 transition-all" title="Volver al sitio">
              <span className="material-symbols-outlined text-nordic/60 text-lg">person</span>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}
