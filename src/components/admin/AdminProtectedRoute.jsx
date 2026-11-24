// src/components/admin/AdminProtectedRoute.jsx
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAdmin } from "../../context/AdminContext";
import { Loader2, ShieldCheck } from "lucide-react";

export default function AdminProtectedRoute({ children }) {
  const { admin, isAuthenticated, loading } = useAdmin();
  const location = useLocation();

  if (loading) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          background: "linear-gradient(135deg, var(--deep-burgundy) 0%, var(--burgundy) 100%)",
          color: "#fff",
        }}
      >
        <div style={{ width: "56px", height: "56px", borderRadius: "14px", background: "rgba(196,135,146,0.18)", border: "1.5px solid rgba(196,135,146,0.4)", display: "flex", alignItems: "center", justifyContent: "center", marginBottom: "0.5rem" }}>
          <ShieldCheck size={28} color="#C48792" />
        </div>
        <Loader2 size={30} color="#C48792" style={{ animation: "spin 1s linear infinite" }} />
        <p style={{ color: "var(--soft-rose)", fontSize: "0.9rem" }}>
          Verifying administrative session…
        </p>
        <style>{`@keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }`}</style>
      </div>
    );
  }

  // Not authenticated or not an admin → redirect to admin login
  if (!isAuthenticated || !admin || admin.role !== "admin") {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
}
