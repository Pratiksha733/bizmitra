// src/components/common/Toast.jsx
import React from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { useShop } from "../../context/ShopContext";

export default function Toast() {
  const { toasts, removeToast } = useShop();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        const isInfo = toast.type === "info";
        const isWarning = toast.type === "warning";

        return (
          <div
            key={toast.id}
            className={`toast ${isError ? "toast-error" : isInfo ? "toast-info" : ""}`}
          >
            {isError ? (
              <AlertCircle size={18} color="#ef4444" />
            ) : isInfo ? (
              <Info size={18} color="#C48792" />
            ) : isWarning ? (
              <AlertCircle size={18} color="#f59e0b" />
            ) : (
              <CheckCircle2 size={18} color="#10b981" />
            )}
            <span style={{ flex: 1 }}>{toast.message}</span>
            <button
              className="toast-close"
              onClick={() => removeToast(toast.id)}
              aria-label="Close notification"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
