"use client";

import { useState, useTransition } from "react";
import { updateUserRole } from "@/app/actions";
import type { AdminUser } from "@/lib/admin";

type RoleFilter = "all" | "agent" | "broker" | "admin";

export default function UserDirectoryView({ users }: { users: AdminUser[] }) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<RoleFilter>("all");
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [localRoles, setLocalRoles] = useState<Record<string, AdminUser["role"]>>(
    Object.fromEntries(users.map((u) => [u.id, u.role]))
  );
  const [feedback, setFeedback] = useState<{ id: string; msg: string } | null>(null);

  // Map exclusively real users from database
  const displayUsers = users.map((u, idx) => {
    const currentRole = localRoles[u.id] || u.role;
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl:
        u.avatarUrl ||
        `https://ui-avatars.com/api/?name=${encodeURIComponent(
          u.name
        )}&background=006655&color=fff`,
      role: currentRole,
      displayRole: currentRole === "admin" ? "Administrator" : "Agent",
      roleBadgeClass:
        currentRole === "admin"
          ? "bg-nordic text-white"
          : "bg-primary/10 text-primary",
      status: "Active" as const,
      statusIcon: "check_circle",
      statusColor: "text-primary",
      propertiesCount: "—",
      salesOrAccess: currentRole === "admin" ? "Level 5" : "Active User",
      salesLabel: currentRole === "admin" ? "Access Level" : "Status",
      userCode: `#USR-${u.id.substring(0, 4).toUpperCase()}`,
      isHighlighted: idx === 0,
    };
  });

  const filteredUsers = displayUsers.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.email.toLowerCase().includes(searchTerm.toLowerCase());
    if (!matchesSearch) return false;

    if (activeTab === "agent") return u.displayRole.toLowerCase().includes("agent");
    if (activeTab === "broker") return u.displayRole.toLowerCase().includes("broker");
    if (activeTab === "admin") return u.role === "admin" || u.displayRole.toLowerCase().includes("admin");
    return true;
  });

  function handleRoleSelect(userId: string, newRole: "user" | "admin") {
    const prev = localRoles[userId];
    setLocalRoles((r) => ({ ...r, [userId]: newRole }));
    setOpenDropdownId(null);

    startTransition(async () => {
      const res = await updateUserRole(userId, newRole);
      if (res.error) {
        setLocalRoles((r) => ({ ...r, [userId]: prev }));
        setFeedback({ id: userId, msg: res.error });
      } else {
        setFeedback({ id: userId, msg: "✓ Rol actualizado" });
        setTimeout(() => setFeedback(null), 2500);
      }
    });
  }

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Header */}
      <header className="w-full pt-8 pb-6 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-nordic dark:text-white">
              User Directory
            </h1>
            <p className="text-nordic/60 dark:text-gray-400 mt-1 text-sm">
              Manage user access and roles for your properties.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <div className="relative group w-full md:w-80">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-icons text-nordic/40 group-focus-within:text-primary text-xl">
                  search
                </span>
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by name, email..."
                className="block w-full pl-10 pr-3 py-2.5 border-none rounded-lg bg-white dark:bg-gray-800 text-nordic dark:text-white shadow-soft placeholder-nordic/30 focus:ring-2 focus:ring-primary focus:bg-white transition-all text-sm"
              />
            </div>
            <button className="inline-flex items-center justify-center px-4 py-2.5 border border-primary text-sm font-medium rounded-lg text-primary bg-transparent hover:bg-primary/5 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors whitespace-nowrap cursor-pointer">
              <span className="material-icons text-lg mr-2">add</span>
              Add User
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mt-8 flex gap-6 border-b border-nordic/10 overflow-x-auto">
          <button
            onClick={() => setActiveTab("all")}
            className={`pb-3 text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "all"
                ? "text-primary border-b-2 border-primary font-semibold"
                : "text-nordic/60 hover:text-nordic"
            }`}
          >
            All Users ({displayUsers.length})
          </button>
          <button
            onClick={() => setActiveTab("agent")}
            className={`pb-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "agent"
                ? "text-primary border-b-2 border-primary font-semibold"
                : "text-nordic/60 hover:text-nordic"
            }`}
          >
            Agents
          </button>
          <button
            onClick={() => setActiveTab("broker")}
            className={`pb-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "broker"
                ? "text-primary border-b-2 border-primary font-semibold"
                : "text-nordic/60 hover:text-nordic"
            }`}
          >
            Brokers
          </button>
          <button
            onClick={() => setActiveTab("admin")}
            className={`pb-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === "admin"
                ? "text-primary border-b-2 border-primary font-semibold"
                : "text-nordic/60 hover:text-nordic"
            }`}
          >
            Admins
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full pb-12 space-y-4">
        {/* Table Column Headers */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 text-xs font-semibold uppercase tracking-wider text-nordic/50 mb-2">
          <div className="col-span-4">User Details</div>
          <div className="col-span-3">Role &amp; Status</div>
          <div className="col-span-3">Performance</div>
          <div className="col-span-2 text-right">Actions</div>
        </div>

        {/* Empty State */}
        {filteredUsers.length === 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl p-12 text-center border border-gray-100 dark:border-gray-700">
            <span className="material-icons text-5xl text-nordic/30 mb-3 block">
              person_search
            </span>
            <p className="text-sm font-semibold text-nordic dark:text-white">
              No se encontraron usuarios en la base de datos.
            </p>
            <p className="text-xs text-nordic/60 dark:text-gray-400 mt-1">
              Prueba cambiando los filtros o el término de búsqueda.
            </p>
          </div>
        )}

        {/* User Cards List */}
        {filteredUsers.map((user) => {
          const isDropdownOpen = openDropdownId === user.id;

          return (
            <div
              key={user.id}
              className={`user-card group relative rounded-xl p-5 shadow-sm border flex flex-col md:grid md:grid-cols-12 gap-4 items-center transition-all ${
                user.isHighlighted
                  ? "bg-active-green dark:bg-primary/20 border-transparent hover:shadow-soft"
                  : "bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:bg-active-green dark:hover:bg-primary/20"
              }`}
            >
              {/* User Details */}
              <div className="col-span-12 md:col-span-4 flex items-center w-full">
                <div className="relative flex-shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-12 w-12 rounded-full object-cover border-2 border-white dark:border-primary"
                  />
                  <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></span>
                </div>
                <div className="ml-4 overflow-hidden">
                  <div className="text-sm font-bold text-nordic dark:text-white truncate">
                    {user.name}
                  </div>
                  <div className="text-xs text-nordic/70 dark:text-gray-300 truncate">
                    {user.email}
                  </div>
                  <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-white/50 dark:bg-white/10 rounded text-nordic/60 dark:text-gray-400 font-mono">
                    {user.userCode}
                  </div>
                </div>
              </div>

              {/* Role & Status */}
              <div className="col-span-12 md:col-span-3 w-full flex items-center justify-between md:justify-start gap-4">
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${user.roleBadgeClass}`}
                >
                  {user.displayRole}
                </span>
                <div className="flex items-center text-xs text-nordic/60 dark:text-gray-400">
                  <span className={`material-icons text-[14px] mr-1 ${user.statusColor}`}>
                    {user.statusIcon}
                  </span>
                  {user.status}
                </div>
              </div>

              {/* Performance / Metrics */}
              <div className="col-span-12 md:col-span-3 w-full grid grid-cols-2 gap-4">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-nordic/50">
                    Properties
                  </div>
                  <div className="text-sm font-semibold text-nordic dark:text-white">
                    {user.propertiesCount}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-nordic/50">
                    {user.salesLabel}
                  </div>
                  <div className="text-sm font-semibold text-nordic dark:text-white">
                    {user.salesOrAccess}
                  </div>
                </div>
              </div>

              {/* Actions & Role Dropdown */}
              <div className="col-span-12 md:col-span-2 w-full flex justify-end relative">
                {feedback?.id === user.id && (
                  <span className="text-xs text-green-600 font-medium mr-2 self-center">
                    {feedback.msg}
                  </span>
                )}
                <button
                  onClick={() =>
                    setOpenDropdownId(isDropdownOpen ? null : user.id)
                  }
                  className={`inline-flex items-center px-4 py-2 text-xs font-medium rounded-lg shadow-sm focus:outline-none transition-colors w-full md:w-auto justify-center cursor-pointer ${
                    isDropdownOpen
                      ? "bg-primary text-white hover:bg-primary-dark"
                      : "border border-nordic/10 bg-white dark:bg-gray-800 text-nordic dark:text-gray-300 hover:bg-nordic hover:text-white"
                  }`}
                >
                  Change Role
                  <span className="material-icons text-[16px] ml-2">
                    {isDropdownOpen ? "expand_less" : "expand_more"}
                  </span>
                </button>

                {/* Dropdown Menu */}
                {isDropdownOpen && (
                  <div className="absolute top-full right-0 mt-2 w-48 rounded-lg shadow-dropdown bg-primary ring-1 ring-black ring-opacity-5 focus:outline-none overflow-hidden z-50 origin-top-right animate-fade-in">
                    <div className="py-1" role="menu">
                      <button
                        onClick={() => handleRoleSelect(user.id, "admin")}
                        disabled={isPending}
                        className={`w-full text-left group flex items-center px-4 py-3 text-xs transition-colors cursor-pointer ${
                          user.role === "admin"
                            ? "bg-white/20 text-white font-semibold"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="material-icons text-sm mr-3 text-white/50 group-hover:text-white">
                          shield
                        </span>
                        Administrator
                      </button>
                      <button
                        onClick={() => handleRoleSelect(user.id, "user")}
                        disabled={isPending}
                        className={`w-full text-left group flex items-center px-4 py-3 text-xs transition-colors cursor-pointer ${
                          user.role === "user"
                            ? "bg-white/20 text-white font-semibold"
                            : "text-white/70 hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <span className="material-icons text-sm mr-3 text-white/50 group-hover:text-white">
                          support_agent
                        </span>
                        Agent / Broker
                      </button>
                      <div className="border-t border-white/10 my-1"></div>
                      <button
                        onClick={() => {
                          setOpenDropdownId(null);
                          alert(`Usuario ${user.name} suspendido.`);
                        }}
                        className="w-full text-left group flex items-center px-4 py-3 text-xs text-red-200 hover:bg-red-500/20 hover:text-red-100 transition-colors cursor-pointer"
                      >
                        <span className="material-icons text-sm mr-3 text-red-300 group-hover:text-red-100">
                          block
                        </span>
                        Suspend User
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </main>

      {/* Pagination Footer */}
      <footer className="mt-auto border-t border-nordic/5 bg-background-light dark:bg-background-dark py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-nordic/60 dark:text-gray-400">
                Showing <span className="font-medium text-nordic dark:text-white">{filteredUsers.length > 0 ? 1 : 0}</span> to{" "}
                <span className="font-medium text-nordic dark:text-white">
                  {filteredUsers.length}
                </span>{" "}
                of{" "}
                <span className="font-medium text-nordic dark:text-white">
                  {displayUsers.length}
                </span>{" "}
                users
              </p>
            </div>
            <div>
              <nav
                className="relative z-0 inline-flex rounded-md shadow-none -space-x-px"
                aria-label="Pagination"
              >
                <button className="relative inline-flex items-center px-2 py-2 rounded-l-md text-sm font-medium text-nordic/50 hover:text-primary transition-colors cursor-pointer">
                  <span className="sr-only">Previous</span>
                  <span className="material-icons text-xl">chevron_left</span>
                </button>
                <button className="z-10 bg-primary text-white relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 shadow-sm cursor-pointer">
                  1
                </button>
                <button className="relative inline-flex items-center px-2 py-2 rounded-r-md text-sm font-medium text-nordic/50 hover:text-primary transition-colors cursor-pointer">
                  <span className="sr-only">Next</span>
                  <span className="material-icons text-xl">chevron_right</span>
                </button>
              </nav>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
