// src/components/common/AuthModal.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  X, User, Mail, Lock, LogIn, UserPlus, LogOut,
  ShieldCheck, Eye, EyeOff, AlertCircle, Loader2,
} from "lucide-react";
import { useShop } from "../../context/ShopContext";
import { useUser } from "../../context/UserContext";

export default function AuthModal() {
  const { isAuthModalOpen, closeAuthModal, authModalTab, setAuthModalTab, showToast } = useShop();
  const { user, login, register, logout, isAuthenticated } = useUser();

  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Clear form and errors when modal opens or tab switches
  useEffect(() => {
    if (isAuthModalOpen) {
      setFormData({ name: "", email: "", password: "" });
      setErrorMsg("");
      setShowPassword(false);
    }
  }, [isAuthModalOpen, authModalTab]);

  if (!isAuthModalOpen) return null;

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (errorMsg) setErrorMsg("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    // Frontend validation before hitting the backend
    if (authModalTab === "register") {
      if (!formData.name.trim() || formData.name.trim().length < 2) {
        setErrorMsg("Please enter your full name (at least 2 characters).");
        return;
      }
    }
    if (!formData.email.trim()) {
      setErrorMsg("Please enter your email address.");
      return;
    }
    if (!formData.password || formData.password.length < 8) {
      setErrorMsg("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (authModalTab === "login") {
        const data = await login({ email: formData.email, password: formData.password });
        showToast(`Welcome back, ${data.user.name}! 👋`, "success");
        closeAuthModal();
      } else {
        const data = await register({
          name: formData.name,
          email: formData.email,
          password: formData.password,
        });
        showToast(`Account created! Welcome to BizMitra, ${data.user.name}! 🎉`, "success");
        closeAuthModal();
      }
    } catch (err) {
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully.", "info");
    closeAuthModal();
  };

  return (
    <div className="modal-overlay" onClick={closeAuthModal}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: "440px" }}
      >
        <button className="modal-close-btn" onClick={closeAuthModal} aria-label="Close modal">
          <X size={18} />
        </button>

        <div style={{ padding: "1.75rem 2rem" }}>
          {isAuthenticated && user ? (
            /* ── Logged-in profile view ── */
            <div>
              <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                <div
                  style={{
                    width: "72px",
                    height: "72px",
                    borderRadius: "50%",
                    background: "var(--primary)",
                    margin: "0 auto 0.75rem auto",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: "#fff",
                    fontSize: "1.6rem",
                    fontWeight: 800,
                    border: "3px solid var(--accent)",
                  }}
                >
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <h3 style={{ fontSize: "1.3rem", color: "var(--primary)", fontWeight: 700 }}>
                  Hello, {user.name}!
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem" }}>
                  {user.email}
                </p>
              </div>

              <div
                style={{
                  background: "var(--bg-main)",
                  borderRadius: "var(--radius-md)",
                  padding: "1rem",
                  marginBottom: "1.5rem",
                  fontSize: "0.85rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Account Status</span>
                  <span style={{ color: "#10b981", fontWeight: 700, display: "flex", alignItems: "center", gap: "4px" }}>
                    <ShieldCheck size={14} /> Verified Member
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Account Type</span>
                  <span style={{ fontWeight: 700, color: "var(--primary)", textTransform: "capitalize" }}>
                    {user.role}
                  </span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Member Since</span>
                  <span style={{ fontWeight: 600 }}>
                    {new Date(user.createdAt).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}
                  </span>
                </div>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <Link
                  to="/account"
                  onClick={closeAuthModal}
                  className="btn btn-primary"
                  style={{ width: "100%", justifyContent: "center", textAlign: "center" }}
                >
                  <span>Go to My Account Page</span>
                </Link>

                <button
                  className="btn btn-outline"
                  onClick={handleLogout}
                  style={{ width: "100%", color: "#ef4444", borderColor: "#fecaca" }}
                >
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            </div>
          ) : (
            /* ── Login / Register form ── */
            <div>
              <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.4rem", color: "var(--primary)", fontWeight: 800 }}>
                  {authModalTab === "login" ? "Welcome to BizMitra" : "Create an Account"}
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginTop: "4px" }}>
                  Everything you need, all in one place.
                </p>
              </div>

              {/* Tabs */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  background: "var(--bg-main)",
                  borderRadius: "var(--radius-md)",
                  padding: "4px",
                  marginBottom: "1.5rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => { setAuthModalTab("login"); setErrorMsg(""); }}
                  style={{
                    padding: "0.55rem",
                    borderRadius: "var(--radius-sm)",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    background: authModalTab === "login" ? "var(--secondary)" : "transparent",
                    color: authModalTab === "login" ? "var(--primary)" : "var(--text-muted)",
                    boxShadow: authModalTab === "login" ? "var(--shadow-sm)" : "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthModalTab("register"); setErrorMsg(""); }}
                  style={{
                    padding: "0.55rem",
                    borderRadius: "var(--radius-sm)",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                    background: authModalTab === "register" ? "var(--secondary)" : "transparent",
                    color: authModalTab === "register" ? "var(--primary)" : "var(--text-muted)",
                    boxShadow: authModalTab === "register" ? "var(--shadow-sm)" : "none",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  Register
                </button>
              </div>

              {/* Error banner */}
              {errorMsg && (
                <div
                  style={{
                    background: "#fef2f2",
                    border: "1px solid #fca5a5",
                    borderRadius: "var(--radius-md)",
                    padding: "0.75rem 1rem",
                    marginBottom: "1rem",
                    fontSize: "0.84rem",
                    color: "#b91c1c",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "8px",
                  }}
                >
                  <AlertCircle size={16} style={{ flexShrink: 0, marginTop: "1px" }} />
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {/* Name field — registration only */}
                {authModalTab === "register" && (
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
                      Full Name
                    </label>
                    <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.55rem 0.85rem", background: "var(--bg-main)" }}>
                      <User size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                      <input
                        type="text"
                        name="name"
                        placeholder="e.g. Arjun Mehta"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        disabled={submitting}
                        style={{ border: "none", background: "transparent", width: "100%", outline: "none" }}
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
                    Email Address
                  </label>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.55rem 0.85rem", background: "var(--bg-main)" }}>
                    <Mail size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                    <input
                      type="email"
                      name="email"
                      placeholder="name@example.com"
                      value={formData.email}
                      onChange={handleChange}
                      required
                      disabled={submitting}
                      autoComplete="email"
                      style={{ border: "none", background: "transparent", width: "100%", outline: "none" }}
                    />
                  </div>
                </div>

                {/* Password */}
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 600, color: "var(--text-main)", marginBottom: "4px" }}>
                    Password {authModalTab === "register" && <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>(min 8 characters)</span>}
                  </label>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.55rem 0.85rem", background: "var(--bg-main)" }}>
                    <Lock size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      value={formData.password}
                      onChange={handleChange}
                      required
                      disabled={submitting}
                      autoComplete={authModalTab === "login" ? "current-password" : "new-password"}
                      style={{ border: "none", background: "transparent", width: "100%", outline: "none" }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "2px", display: "flex" }}
                      tabIndex={-1}
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ width: "100%", marginTop: "0.25rem", opacity: submitting ? 0.75 : 1, cursor: submitting ? "not-allowed" : "pointer" }}
                >
                  {submitting ? (
                    <><Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> {authModalTab === "login" ? "Signing in…" : "Creating account…"}</>
                  ) : authModalTab === "login" ? (
                    <><LogIn size={16} /> Sign In</>
                  ) : (
                    <><UserPlus size={16} /> Create Account</>
                  )}
                </button>
              </form>

              {/* Switch tab hint */}
              <p style={{ textAlign: "center", marginTop: "1.1rem", fontSize: "0.83rem", color: "var(--text-muted)" }}>
                {authModalTab === "login" ? (
                  <>Don't have an account?{" "}
                    <button onClick={() => { setAuthModalTab("register"); setErrorMsg(""); }} style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: 700, cursor: "pointer", padding: 0 }}>
                      Register here
                    </button>
                  </>
                ) : (
                  <>Already have an account?{" "}
                    <button onClick={() => { setAuthModalTab("login"); setErrorMsg(""); }} style={{ background: "none", border: "none", color: "var(--primary)", fontWeight: 700, cursor: "pointer", padding: 0 }}>
                      Sign in
                    </button>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
        <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      </div>
    </div>
  );
}
