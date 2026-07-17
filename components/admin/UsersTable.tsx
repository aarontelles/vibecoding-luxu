"use client";

import { useState, useTransition } from "react";
import { updateUserRole } from "@/app/actions";
import type { AdminUser } from "@/lib/admin";

const ROLE_LABELS: Record<AdminUser["role"], string> = {
  user: "Usuario",
  admin: "Administrador",
};

const ROLE_COLORS: Record<AdminUser["role"], string> = {
  user: "bg-gray-100 text-gray-700",
  admin: "bg-mosque/10 text-mosque",
};

function formatDate(iso: string | null) {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export default function UsersTable({ users }: { users: AdminUser[] }) {
  const [feedback, setFeedback] = useState<{ id: string; msg: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();
  const [localRoles, setLocalRoles] = useState<Record<string, AdminUser["role"]>>(
    Object.fromEntries(users.map((u) => [u.id, u.role]))
  );

  function handleRoleChange(userId: string, newRole: AdminUser["role"]) {
    const prev = localRoles[userId];
    setLocalRoles((r) => ({ ...r, [userId]: newRole }));
    setFeedback(null);

    startTransition(async () => {
      const result = await updateUserRole(userId, newRole);
      if (result.error) {
        setLocalRoles((r) => ({ ...r, [userId]: prev })); // revert
        setFeedback({ id: userId, msg: result.error! });
      } else {
        setFeedback({ id: userId, msg: "✓ Rol actualizado" });
        setTimeout(() => setFeedback(null), 2500);
      }
    });
  }

  if (users.length === 0) {
    return (
      <div className="text-center py-16 text-gray-400">
        <span className="material-icons text-5xl block mb-3 opacity-30">
          people
        </span>
        <p>No hay usuarios registrados aún.</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-gray-50 border-b border-gray-100">
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Usuario
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Registrado
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Última sesión
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Rol actual
            </th>
            <th className="text-left px-6 py-4 font-medium text-gray-500 uppercase tracking-wider text-xs">
              Cambiar rol
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {users.map((user) => {
            const role = localRoles[user.id];
            const isUpdating = isPending;

            return (
              <tr
                key={user.id}
                className="hover:bg-gray-50/60 transition-colors"
              >
                {/* Avatar + Info */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full overflow-hidden bg-gray-200 flex-shrink-0 ring-1 ring-gray-100">
                      {user.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={user.avatarUrl}
                          alt={user.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-nordic-dark text-white text-sm font-semibold">
                          {user.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-nordic-dark">{user.name}</p>
                      <p className="text-xs text-gray-400">{user.email}</p>
                    </div>
                  </div>
                </td>

                {/* Registrado */}
                <td className="px-6 py-4 text-gray-500 text-xs">
                  {formatDate(user.createdAt)}
                </td>

                {/* Última sesión */}
                <td className="px-6 py-4 text-gray-500 text-xs">
                  {formatDate(user.lastSignIn)}
                </td>

                {/* Rol actual badge */}
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${ROLE_COLORS[role]}`}
                  >
                    {ROLE_LABELS[role]}
                  </span>
                </td>

                {/* Selector de rol */}
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2">
                    <select
                      value={role}
                      disabled={isUpdating}
                      onChange={(e) =>
                        handleRoleChange(
                          user.id,
                          e.target.value as AdminUser["role"]
                        )
                      }
                      className="text-xs border border-gray-200 rounded-lg px-3 py-1.5 bg-white text-nordic-dark focus:outline-none focus:ring-2 focus:ring-mosque/30 disabled:opacity-50 cursor-pointer hover:border-mosque/40 transition-colors"
                    >
                      <option value="user">Usuario</option>
                      <option value="admin">Administrador</option>
                    </select>
                    {feedback?.id === user.id && (
                      <span
                        className={`text-xs font-medium transition-opacity ${
                          feedback.msg.startsWith("✓")
                            ? "text-green-600"
                            : "text-red-500"
                        }`}
                      >
                        {feedback.msg}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
