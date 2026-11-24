// src/pages/admin/AdminSetupPage.jsx
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { 
  KeyRound, 
  User, 
  Mail, 
  Lock, 
  ShieldAlert, 
  CheckCircle2, 
  ArrowRight, 
  AlertCircle,
  ArrowLeft 
} from "lucide-react";
import { useAdmin } from "../../context/AdminContext";

export default function AdminSetupPage() {
  const { setup, setupRequired, loading } = useAdmin();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [setupSecret, setSetupSecret] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password must be at least 8 characters long.");
      return;
    }

    if (!setupSecret.trim()) {
      setErrorMessage("Please enter the Admin Setup Secret configured in backend/.env.");
      return;
    }

    setSubmitting(true);

    try {
      await setup({ name, email, password, setupSecret });
      setSuccessMessage("Single Administrator account successfully established in MongoDB Atlas!");
      setTimeout(() => {
        navigate("/admin/dashboard", { replace: true });
      }, 1500);
    } catch (err) {
      setErrorMessage(err.message || "Failed to initialize administrator account.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!loading && !setupRequired) {
    return (
      <div
        style={{
          minHeight: "80vh",
          background: "var(--bg-main)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "2rem 1.25rem",
        }}
      >
        <div
          style={{
            maxWidth: "480px",
            background: "#ffffff",
            padding: "2.5rem 2rem",
            borderRadius: "var(--radius-lg)",
            border: "1px solid var(--border)",
            boxShadow: "var(--shadow-lg)",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              background: "#fee2e2",
              color: "#dc2626",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1.25rem auto",
            }}
          >
            <ShieldAlert size={32} />
          </div>

          <h2 style={{ fontSize: "1.45rem", fontWeight: 800, color: "var(--primary)", marginBottom: "0.5rem" }}>
            Admin Setup Locked
          </h2>
          <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", lineHeight: 1.6, marginBottom: "1.75rem" }}>
            BizMitra already has an established administrator account in MongoDB Atlas. Additional admin signups are strictly prohibited.
          </p>

          <Link to="/admin/login" className="btn btn-primary" style={{ width: "100%" }}>
            <span>Go to Admin Login</span>
            <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "85vh",
        background: "var(--bg-main)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2.5rem 1.25rem",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: "520px",
          background: "#ffffff",
          borderRadius: "var(--radius-lg)",
          boxShadow: "var(--shadow-xl)",
          border: "1px solid var(--border)",
          overflow: "hidden",
        }}
      >
        {/* Header Banner */}
        <div
          style={{
            background: "var(--deep-burgundy)",
            color: "#ffffff",
            padding: "2.25rem 2rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: "56px",
              height: "56px",
              borderRadius: "14px",
              background: "rgba(196, 135, 146, 0.2)",
              color: "var(--accent)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 1rem auto",
              border: "1px solid rgba(196, 135, 146, 0.4)",
            }}
          >
            <KeyRound size={28} />
          </div>

          <h1 style={{ fontSize: "1.5rem", fontWeight: 800 }}>
            Initial Single-Admin Setup
          </h1>
          <p style={{ color: "var(--soft-rose)", fontSize: "0.85rem", marginTop: "4px" }}>
            Establish the solitary administrator record in MongoDB Atlas
          </p>
        </div>

        {/* Form Container */}
        <div style={{ padding: "2rem" }}>
          <div
            style={{
              background: "var(--blush-pink)",
              border: "1px solid var(--soft-rose)",
              borderRadius: "var(--radius-md)",
              padding: "0.85rem 1rem",
              marginBottom: "1.5rem",
              fontSize: "0.82rem",
              color: "var(--deep-burgundy)",
              lineHeight: 1.5,
            }}
          >
            🔒 <strong>One-Time Setup:</strong> This form can only be used once. After your admin account is registered, setup will be permanently locked.
          </div>

          {errorMessage && (
            <div
              style={{
                background: "var(--danger-light)",
                border: "1px solid #fca5a5",
                borderRadius: "var(--radius-md)",
                padding: "0.85rem 1rem",
                marginBottom: "1.25rem",
                color: "#b91c1c",
                fontSize: "0.88rem",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <AlertCircle size={18} color="#dc2626" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              style={{
                background: "var(--success-light)",
                border: "1px solid #86efac",
                borderRadius: "var(--radius-md)",
                padding: "0.85rem 1rem",
                marginBottom: "1.25rem",
                color: "#166534",
                fontSize: "0.88rem",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <CheckCircle2 size={18} color="#16a34a" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
            <div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "4px" }}>
                Admin Full Name *
              </label>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.6rem 0.85rem", background: "var(--bg-main)" }}>
                <User size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                <input
                  type="text"
                  required
                  placeholder="e.g. Master Administrator"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.9rem" }}
                />
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "4px" }}>
                Admin Email Address *
              </label>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.6rem 0.85rem", background: "var(--bg-main)" }}>
                <Mail size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                <input
                  type="email"
                  required
                  placeholder="admin@bizmitra.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.9rem" }}
                />
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "4px" }}>
                  Password (min 8 chars) *
                </label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.6rem 0.85rem", background: "var(--bg-main)" }}>
                  <Lock size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.9rem" }}
                  />
                </div>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, marginBottom: "4px" }}>
                  Confirm Password *
                </label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.6rem 0.85rem", background: "var(--bg-main)" }}>
                  <Lock size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.9rem" }}
                  />
                </div>
              </div>
            </div>

            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "4px" }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 700 }}>
                  Admin Setup Secret *
                </label>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  From backend/.env
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.6rem 0.85rem", background: "var(--bg-main)" }}>
                <KeyRound size={16} color="var(--accent)" style={{ marginRight: "8px" }} />
                <input
                  type="password"
                  required
                  placeholder="Enter ADMIN_SETUP_SECRET"
                  value={setupSecret}
                  onChange={(e) => setSetupSecret(e.target.value)}
                  style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.9rem" }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-accent btn-lg"
              style={{
                width: "100%",
                marginTop: "0.75rem",
                fontWeight: 700,
                opacity: submitting ? 0.7 : 1,
              }}
            >
              <span>{submitting ? "Initializing Administrator..." : "Register Single Administrator"}</span>
              <ArrowRight size={17} />
            </button>
          </form>

          <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
            <Link
              to="/admin/login"
              style={{
                fontSize: "0.85rem",
                color: "var(--primary)",
                fontWeight: 600,
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
              }}
            >
              <ArrowLeft size={14} /> Already initialized? Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
