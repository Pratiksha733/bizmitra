// src/components/common/CustomerProtectedRoute.jsx
import React from "react";
import { useUser } from "../../context/UserContext";
import { useShop } from "../../context/ShopContext";
import { Loader2, Lock } from "lucide-react";

export default function CustomerProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useUser();
  const { openAuthModal } = useShop();

  if (loading) {
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1rem",
          color: "var(--text-muted)",
        }}
      >
        <Loader2
          size={36}
          color="var(--primary)"
          style={{ animation: "spin 1s linear infinite" }}
        />
        <p style={{ fontSize: "0.95rem" }}>Verifying your session…</p>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    // Store the intended URL so we can redirect back after login
    return (
      <div
        style={{
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: "1.25rem",
          padding: "2rem",
          textAlign: "center",
        }}
      >
        <div
          style={{
            width: "64px",
            height: "64px",
            borderRadius: "50%",
            background: "var(--primary-subtle)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Lock size={30} color="var(--primary)" />
        </div>
        <div>
          <h2
            style={{
              fontSize: "1.4rem",
              fontWeight: 800,
              color: "var(--primary)",
              marginBottom: "0.4rem",
            }}
          >
            Sign In Required
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            Please sign in to access this page.
          </p>
        </div>
        <button
          className="btn btn-primary"
          onClick={() => openAuthModal("login")}
          style={{ padding: "0.75rem 2rem", fontWeight: 700 }}
        >
          Sign In / Create Account
        </button>
      </div>
    );
  }

  return children;
}
