"use client";

import { useState } from "react";

export type Tab = "properties" | "users";

export default function AdminTabs({
  propertiesTab,
  usersTab,
  propertiesCount,
  usersCount,
}: {
  propertiesTab: React.ReactNode;
  usersTab: React.ReactNode;
  propertiesCount: number;
  usersCount: number;
}) {
  const [active, setActive] = useState<Tab>("properties");

  return (
    <div>
      {/* Tab bar */}
      <div className="flex items-center gap-1 bg-white rounded-xl p-1 shadow-sm border border-gray-100 w-fit mb-8">
        <button
          onClick={() => setActive("properties")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            active === "properties"
              ? "bg-nordic-dark text-white shadow-sm"
              : "text-gray-500 hover:text-nordic-dark"
          }`}
        >
          <span className="material-icons text-base">home_work</span>
          Propiedades
          <span
            className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
              active === "properties"
                ? "bg-white/20 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {propertiesCount}
          </span>
        </button>
        <button
          onClick={() => setActive("users")}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
            active === "users"
              ? "bg-nordic-dark text-white shadow-sm"
              : "text-gray-500 hover:text-nordic-dark"
          }`}
        >
          <span className="material-icons text-base">people</span>
          Usuarios & Roles
          <span
            className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
              active === "users"
                ? "bg-white/20 text-white"
                : "bg-gray-100 text-gray-600"
            }`}
          >
            {usersCount}
          </span>
        </button>
      </div>

      {/* Tab content */}
      <div>{active === "properties" ? propertiesTab : usersTab}</div>
    </div>
  );
}
