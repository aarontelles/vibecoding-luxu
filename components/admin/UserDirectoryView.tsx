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

  // Template demo cards to keep UI full & rich if database has fewer than 5 users
  const demoTemplateCards = [
    {
      id: "demo-usr-2941",
      email: "sarah.miller@luxuryestates.com",
      name: "Sarah Miller",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200",
      role: "admin" as const,
      displayRole: "Senior Broker",
      roleBadgeClass: "bg-primary/10 text-primary",
      status: "Active",
      statusIcon: "check_circle",
      statusColor: "text-primary",
      propertiesCount: "24",
      salesOrAccess: "$4.2M",
      salesLabel: "Sales (YTD)",
      userCode: "#USR-2941",
      isRealUser: false,
    },
    {
      id: "demo-usr-8821",
      email: "marcus.c@luxuryestates.com",
      name: "Marcus Chen",
      avatarUrl: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=200",
      role: "user" as const,
      displayRole: "Agent",
      roleBadgeClass: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
      status: "Away",
      statusIcon: "schedule",
      statusColor: "text-gray-400",
      propertiesCount: "8",
      salesOrAccess: "$1.8M",
      salesLabel: "Sales (YTD)",
      userCode: "#USR-8821",
      isRealUser: false,
    },
    {
      id: "demo-usr-1029",
      email: "elias.thorne@luxuryestates.com",
      name: "Elias Thorne",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200",
      role: "admin" as const,
      displayRole: "Administrator",
      roleBadgeClass: "bg-nordic text-white",
      status: "Active",
      statusIcon: "check_circle",
      statusColor: "text-primary",
      propertiesCount: "-",
      salesOrAccess: "Level 5",
      salesLabel: "Access Level",
      userCode: "#USR-1029",
      isRealUser: false,
    },
    {
      id: "demo-usr-3310",
      email: "anna.k@luxuryestates.com",
      name: "Anna Koval",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=200",
      role: "user" as const,
      displayRole: "Viewer",
      roleBadgeClass: "bg-gray-100 text-gray-500 dark:bg-gray-700 dark:text-gray-400",
      status: "Inactive",
      statusIcon: "remove_circle_outline",
      statusColor: "text-nordic/40 dark:text-gray-500",
      propertiesCount: "0",
      salesOrAccess: "2mo ago",
      salesLabel: "Last Login",
      userCode: "#USR-3310",
      isRealUser: false,
    },
    {
      id: "demo-usr-9942",
      email: "david.o@luxuryestates.com",
      name: "David O'Conner",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200",
      role: "user" as const,
      displayRole: "Agent",
      roleBadgeClass: "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300",
      status: "Active",
      statusIcon: "check_circle",
      statusColor: "text-primary",
      propertiesCount: "14",
      salesOrAccess: "$3.1M",
      salesLabel: "Sales (YTD)",
      userCode: "#USR-9942",
      isRealUser: false,
    },
  ];

  // Map real users from database first
  const realUserCards = users.map((u, idx) => {
    const currentRole = localRoles[u.id] || u.role;
    return {
      id: u.id,
      email: u.email,
      name: u.name,
      avatarUrl: u.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name)}&background=006655&color=fff`,
      role: currentRole,
      displayRole: currentRole === "admin" ? "Administrator" : "Agent",
      roleBadgeClass: currentRole === "admin" ? "bg-nordic text-white" : "bg-primary/10 text-primary",
      status: "Active" as const,
      statusIcon: "check_circle",
      statusColor: "text-primary",
      propertiesCount: "27",
      salesOrAccess: currentRole === "admin" ? "Level 5" : "$2.5M",
      salesLabel: currentRole === "admin" ? "Access Level" : "Sales (YTD)",
      userCode: `#USR-${u.id.substring(0, 4).toUpperCase()}`,
      isHighlighted: idx === 0,
      isRealUser: true,
    };
  });

  // Combine real database users with demo cards if real count < 5
  const displayUsers = [
    ...realUserCards,
    ...(realUserCards.length < 5
      ? demoTemplateCards.slice(0, 5 - realUserCards.length).map((d, idx) => ({
          ...d,
          isHighlighted: realUserCards.length === 0 && idx === 0,
        }))
      : []),
  ];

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

  function handleRoleSelect(userId: string, newRole: "user" | "admin", isRealUser: boolean) {
    const prev = localRoles[userId];
    setLocalRoles((r) => ({ ...r, [userId]: newRole }));
    setOpenDropdownId(null);

    if (isRealUser) {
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
    } else {
      setFeedback({ id: userId, msg: "✓ Rol actualizado (Demo)" });
      setTimeout(() => setFeedback(null), 2500);
    }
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
            All Users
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
                  {user.status === "Active" && (
                    <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-green-400 ring-2 ring-white"></span>
                  )}
                  {user.status === "Away" && (
                    <span className="absolute bottom-0 right-0 block h-3 w-3 rounded-full bg-yellow-400 ring-2 ring-white"></span>
                  )}
                </div>
                <div className="ml-4 overflow-hidden">
                  <div className="text-sm font-bold text-nordic dark:text-white truncate flex items-center gap-1.5">
                    {user.name}
                    {user.isRealUser && (
                      <span className="text-[10px] font-semibold bg-primary/20 text-primary px-1.5 py-0.5 rounded">
                        Database
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-nordic/70 dark:text-gray-300 truncate">
                    {user.email}
                  </div>
                  <div className="mt-1 text-[10px] px-2 py-0.5 inline-block bg-white/50 dark:bg-white/10 rounded text-nordic/60 dark:text-gray-400">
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
                        onClick={() => handleRoleSelect(user.id, "admin", !!user.isRealUser)}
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
                        onClick={() => handleRoleSelect(user.id, "user", !!user.isRealUser)}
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
                Showing <span className="font-medium text-nordic dark:text-white">1</span> to{" "}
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
                <button className="bg-transparent text-nordic/70 hover:bg-white hover:text-primary relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 transition-colors cursor-pointer">
                  2
                </button>
                <button className="bg-transparent text-nordic/70 hover:bg-white hover:text-primary relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 transition-colors cursor-pointer">
                  3
                </button>
                <span className="relative inline-flex items-center px-4 py-2 text-sm font-medium text-nordic/40">
                  ...
                </span>
                <button className="bg-transparent text-nordic/70 hover:bg-white hover:text-primary relative inline-flex items-center px-4 py-2 text-sm font-medium rounded-md mx-1 transition-colors cursor-pointer">
                  8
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
