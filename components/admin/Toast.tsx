"use client";

import { useEffect, useState } from "react";

export type ToastType = "success" | "error";

export interface ToastData {
  id: number;
  type: ToastType;
  message: string;
}

interface ToastProps {
  toast: ToastData;
  onDismiss: (id: number) => void;
}

function Toast({ toast, onDismiss }: ToastProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Trigger enter animation on mount
    const enterTimer = setTimeout(() => setVisible(true), 10);
    // Auto-dismiss after 4s
    const leaveTimer = setTimeout(() => {
      setVisible(false);
      setTimeout(() => onDismiss(toast.id), 350); // wait for exit animation
    }, 4000);

    return () => {
      clearTimeout(enterTimer);
      clearTimeout(leaveTimer);
    };
  }, [toast.id, onDismiss]);

  const isSuccess = toast.type === "success";

  return (
    <div
      className={`flex items-start gap-3 w-full max-w-sm px-4 py-3.5 rounded-xl shadow-xl border transition-all duration-300 ease-out font-sf-pro
        ${isSuccess
          ? "bg-white border-hint-green/60"
          : "bg-white border-red-200"
        }
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"}
      `}
      role="alert"
    >
      {/* Icon */}
      <div
        className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center mt-0.5 ${
          isSuccess ? "bg-hint-green text-mosque" : "bg-red-100 text-red-600"
        }`}
      >
        <span className="material-icons text-lg leading-none">
          {isSuccess ? "check_circle" : "error"}
        </span>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${isSuccess ? "text-nordic" : "text-red-700"}`}>
          {isSuccess ? "Guardado correctamente" : "Error al guardar"}
        </p>
        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{toast.message}</p>
      </div>

      {/* Dismiss button */}
      <button
        onClick={() => {
          setVisible(false);
          setTimeout(() => onDismiss(toast.id), 350);
        }}
        className="flex-shrink-0 text-gray-300 hover:text-gray-500 transition-colors mt-0.5 cursor-pointer"
        aria-label="Cerrar notificación"
      >
        <span className="material-icons text-base">close</span>
      </button>

      {/* Progress bar */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 rounded-b-xl ${
          isSuccess ? "bg-mosque" : "bg-red-400"
        } ${visible ? "w-0" : "w-full"}`}
        style={{
          transition: visible ? "width 4s linear" : "none",
          width: visible ? "0%" : "100%",
        }}
      />
    </div>
  );
}

interface ToastContainerProps {
  toasts: ToastData[];
  onDismiss: (id: number) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col gap-3 items-end pointer-events-none">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto relative">
          <Toast toast={t} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}
