// src/pages/admin/AdminLoginPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  Lock, Mail, ShieldCheck, AlertCircle, ArrowRight,
  Server, Eye, EyeOff, ArrowLeft, Loader2, User,
  KeyRound, CheckCircle2, RefreshCw
} from "lucide-react";
import { useAdmin } from "../../context/AdminContext";
import { adminApi } from "../../services/adminApi";

export default function AdminLoginPage() {
  const { login, setup, isAuthenticated, loading, backendStatus, setupRequired, refreshAuth } = useAdmin();
  const navigate = useNavigate();

  // "login" or "setup"
  const [mode, setMode] = useState("login");

  // Login form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Recovery form
  const [recoveryEmail, setRecoveryEmail] = useState("");
  const [recoveryPassword, setRecoveryPassword] = useState("");
  const [recoveryConfirm, setRecoveryConfirm] = useState("");
  const [recoverySecret, setRecoverySecret] = useState("");

  // Setup form
  const [setupName, setSetupName] = useState("");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupConfirm, setSetupConfirm] = useState("");
  const [setupSecret, setSetupSecret] = useState("");
  const [showSetupPwd, setShowSetupPwd] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  // Auto-switch to setup mode when backend says no admin exists
  useEffect(() => {
    if (setupRequired) {
      setMode("setup");
    }
  }, [setupRequired]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSubmitting(true);
    try {
      await login(email, password);
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setErrorMessage(err.message || "Invalid administrative credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSetup = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (setupPassword !== setupConfirm) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    if (setupPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      return;
    }
    if (!setupSecret.trim()) {
      setErrorMessage("Admin Setup Secret is required. Check backend/.env → ADMIN_SETUP_SECRET");
      return;
    }
    setSubmitting(true);
    try {
      await setup({ name: setupName, email: setupEmail, password: setupPassword, setupSecret });
      setSuccessMessage("Admin account created! Redirecting to dashboard…");
      setTimeout(() => navigate("/admin/dashboard", { replace: true }), 1500);
    } catch (err) {
      setErrorMessage(err.message || "Setup failed. Check your Setup Secret.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecovery = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    if (recoveryPassword !== recoveryConfirm) {
      setErrorMessage("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      const result = await adminApi.recoverAdmin({
        email: recoveryEmail,
        password: recoveryPassword,
        confirmPassword: recoveryConfirm,
        recoverySecret,
      });
      setEmail(recoveryEmail);
      setPassword("");
      setRecoveryPassword("");
      setRecoveryConfirm("");
      setRecoverySecret("");
      setSuccessMessage(result.message || "Credentials updated. Sign in with your new credentials.");
      setMode("login");
    } catch (err) {
      setErrorMessage(err.message || "Admin account recovery failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const cardStyle = {
    minHeight: "100vh",
    background: "linear-gradient(135deg, var(--deep-burgundy) 0%, var(--burgundy) 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "1.5rem",
    position: "relative",
    fontFamily: "var(--font-sans, sans-serif)",
  };

  const formCardStyle = {
    width: "100%",
    maxWidth: "460px",
    background: "#ffffff",
    borderRadius: "20px",
    boxShadow: "0 30px 60px rgba(0,0,0,0.4)",
    overflow: "hidden",
    position: "relative",
    zIndex: 2,
  };

  const headerStyle = {
    background: "var(--deep-burgundy)",
    color: "#fff",
    padding: "2rem 2rem 1.75rem",
    textAlign: "center",
  };

  const inputWrapStyle = {
    display: "flex",
    alignItems: "center",
    border: "1.5px solid #E8C5CA",
    borderRadius: "10px",
    padding: "0.65rem 0.9rem",
    background: "#F9EDEE",
    gap: "8px",
    marginTop: "6px",
  };

  const inputStyle = {
    border: "none",
    background: "transparent",
    width: "100%",
    fontSize: "0.93rem",
    color: "#35252B",
    outline: "none",
  };

  const labelStyle = {
    display: "block",
    fontSize: "0.8rem",
    fontWeight: 700,
    color: "#35252B",
    marginBottom: "2px",
  };

  const btnPrimary = {
    width: "100%",
    padding: "0.8rem 1rem",
    background: "var(--primary)",
    color: "#fff",
    border: "none",
    borderRadius: "10px",
    fontWeight: 700,
    fontSize: "0.95rem",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    marginTop: "0.5rem",
    letterSpacing: "0.01em",
  };

  if (loading) {
    return (
      <div style={cardStyle}>
        <div style={{ textAlign: "center", color: "#fff" }}>
          <Loader2 size={40} style={{ animation: "spin 1s linear infinite", marginBottom: "1rem" }} />
          <p style={{ fontSize: "1rem", opacity: 0.8 }}>Connecting to BizMitra backend…</p>
        </div>
      </div>
    );
  }

  return (
    <div style={cardStyle}>
      {/* Decorative blobs */}
      <div style={{ position: "absolute", top: "8%", left: "10%", width: "340px", height: "340px", background: "radial-gradient(circle, rgba(196,135,146,0.12) 0%, transparent 70%)", filter: "blur(60px)", pointerEvents: "none" }} />
      <div style={{ position: "absolute", bottom: "8%", right: "10%", width: "380px", height: "380px", background: "radial-gradient(circle, rgba(196,135,146,0.35) 0%, transparent 70%)", filter: "blur(70px)", pointerEvents: "none" }} />

      <div style={formCardStyle}>

        {/* Header */}
        <div style={headerStyle}>
          <div style={{ width: "54px", height: "54px", borderRadius: "14px", background: "rgba(196,135,146,0.18)", border: "1.5px solid rgba(196,135,146,0.4)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
            {mode === "setup" ? <KeyRound size={26} color="#C48792" /> : <Lock size={26} color="#C48792" />}
          </div>
          <h1 style={{ fontSize: "1.55rem", fontWeight: 800, margin: 0 }}>
            Biz<span style={{ color: "#C48792" }}>Mitra</span> Admin
          </h1>
          <p style={{ color: "var(--soft-rose)", fontSize: "0.85rem", marginTop: "5px" }}>
            {mode === "setup"
              ? "First-time setup — create your administrator account"
              : mode === "recover"
                ? "Securely update your existing admin credentials"
                : "Authorized administrative portal"}
          </p>

          {/* Mode tabs */}
          <div style={{ display: "flex", gap: "8px", marginTop: "1.25rem", background: "rgba(0,0,0,0.2)", borderRadius: "10px", padding: "4px" }}>
            <button
              onClick={() => { setMode("login"); setErrorMessage(""); setSuccessMessage(""); }}
              style={{ flex: 1, padding: "0.45rem", borderRadius: "7px", border: "none", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", background: mode === "login" ? "var(--accent)" : "transparent", color: mode === "login" ? "var(--deep-burgundy)" : "var(--soft-rose)", transition: "all 0.2s" }}
            >
              Sign In
            </button>
            <button
              onClick={() => { setMode("setup"); setErrorMessage(""); setSuccessMessage(""); }}
              style={{ flex: 1, padding: "0.45rem", borderRadius: "7px", border: "none", fontWeight: 700, fontSize: "0.82rem", cursor: "pointer", background: mode === "setup" ? "var(--accent)" : "transparent", color: mode === "setup" ? "var(--deep-burgundy)" : "var(--soft-rose)", transition: "all 0.2s" }}
            >
              Initial Setup
            </button>
          </div>
        </div>

        {/* Body */}
        <div style={{ padding: "1.75rem 2rem 2rem" }}>

          {/* Backend status banner */}
          {!backendStatus.online && !backendStatus.checking && (
            <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "10px", padding: "0.85rem 1rem", marginBottom: "1.25rem", fontSize: "0.82rem", color: "#991b1b", display: "flex", alignItems: "flex-start", gap: "8px" }}>
              <Server size={17} style={{ flexShrink: 0, marginTop: "1px" }} />
              <div>
                <strong>Backend offline.</strong> Start your backend server:
                <code style={{ display: "block", marginTop: "5px", background: "#fee2e2", padding: "4px 8px", borderRadius: "5px", fontSize: "0.78rem" }}>
                  cd bizmitra/backend &amp;&amp; node server.js
                </code>
                <button onClick={refreshAuth} style={{ marginTop: "8px", background: "none", border: "none", color: "#dc2626", fontWeight: 700, fontSize: "0.78rem", cursor: "pointer", display: "flex", alignItems: "center", gap: "4px", padding: 0 }}>
                  <RefreshCw size={12} /> Retry connection
                </button>
              </div>
            </div>
          )}

          {/* Error */}
          {errorMessage && (
            <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: "10px", padding: "0.75rem 1rem", marginBottom: "1.1rem", color: "#b91c1c", fontSize: "0.87rem", display: "flex", alignItems: "flex-start", gap: "8px" }}>
              <AlertCircle size={17} style={{ flexShrink: 0, marginTop: "1px" }} />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success */}
          {successMessage && (
            <div style={{ background: "#f0fdf4", border: "1px solid #86efac", borderRadius: "10px", padding: "0.75rem 1rem", marginBottom: "1.1rem", color: "#15803d", fontSize: "0.87rem", display: "flex", alignItems: "center", gap: "8px" }}>
              <CheckCircle2 size={17} />
              <span>{successMessage}</span>
            </div>
          )}

          {/* ── LOGIN FORM ── */}
          {mode === "login" && (
            <>
              <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1.1rem" }}>
                <div>
                  <label style={labelStyle}>Admin Email</label>
                  <div style={inputWrapStyle}>
                    <Mail size={16} color="var(--text-light)" />
                    <input type="email" required placeholder="admin@bizmitra.com" value={email} onChange={e => setEmail(e.target.value)} style={inputStyle} autoComplete="email" />
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Password</label>
                  <div style={inputWrapStyle}>
                    <Lock size={16} color="var(--text-light)" />
                    <input type={showPassword ? "text" : "password"} required placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} style={inputStyle} autoComplete="current-password" />
                    <button type="button" onClick={() => setShowPassword(p => !p)} style={{ background: "none", border: "none", color: "var(--text-light)", cursor: "pointer", padding: "2px", display: "flex" }}>
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </div>
                <button type="submit" disabled={submitting || !backendStatus.online} style={{ ...btnPrimary, opacity: (submitting || !backendStatus.online) ? 0.65 : 1, cursor: (submitting || !backendStatus.online) ? "not-allowed" : "pointer" }}>
                  {submitting ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> Verifying…</> : <><span>Sign In to Admin Console</span><ArrowRight size={16} /></>}
                </button>
              </form>
              <button
                type="button"
                onClick={() => { setMode("recover"); setErrorMessage(""); setSuccessMessage(""); }}
                style={{ display: "block", margin: "1rem auto 0", background: "none", border: "none", color: "#873E50", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer" }}
              >
                Forgot admin email or password?
              </button>
            </>
          )}

          {/* ── RECOVERY FORM ── */}
          {mode === "recover" && (
            <form onSubmit={handleRecovery} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px", padding: "0.75rem 1rem", fontSize: "0.8rem", color: "#92400e" }}>
                This updates the existing admin account. Enter the private recovery secret configured on the backend.
              </div>
              <div>
                <label style={labelStyle}>New Admin Email</label>
                <div style={inputWrapStyle}>
                  <Mail size={16} color="var(--text-light)" />
                  <input type="email" required placeholder="new-admin@bizmitra.com" value={recoveryEmail} onChange={e => setRecoveryEmail(e.target.value)} style={inputStyle} autoComplete="email" />
                </div>
              </div>
              <div>
                <label style={labelStyle}>New Password (min 8 characters)</label>
                <div style={inputWrapStyle}>
                  <Lock size={16} color="var(--text-light)" />
                  <input type="password" required minLength={8} placeholder="Create a strong password" value={recoveryPassword} onChange={e => setRecoveryPassword(e.target.value)} style={inputStyle} autoComplete="new-password" />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Confirm New Password</label>
                <div style={inputWrapStyle}>
                  <Lock size={16} color="var(--text-light)" />
                  <input type="password" required placeholder="Repeat new password" value={recoveryConfirm} onChange={e => setRecoveryConfirm(e.target.value)} style={inputStyle} autoComplete="new-password" />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Admin Recovery Secret</label>
                <div style={inputWrapStyle}>
                  <KeyRound size={16} color="var(--text-light)" />
                  <input type="password" required placeholder="From backend environment variables" value={recoverySecret} onChange={e => setRecoverySecret(e.target.value)} style={inputStyle} autoComplete="off" />
                </div>
              </div>
              <button type="submit" disabled={submitting || !backendStatus.online} style={{ ...btnPrimary, opacity: (submitting || !backendStatus.online) ? 0.65 : 1, cursor: (submitting || !backendStatus.online) ? "not-allowed" : "pointer" }}>
                {submitting ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> Updating credentials…</> : <><span>Recover Admin Account</span><ArrowRight size={16} /></>}
              </button>
              <button
                type="button"
                onClick={() => { setMode("login"); setErrorMessage(""); setSuccessMessage(""); }}
                style={{ background: "none", border: "none", color: "#873E50", fontWeight: 700, fontSize: "0.85rem", cursor: "pointer" }}
              >
                Return to Admin Sign In
              </button>
            </form>
          )}

          {/* ── SETUP FORM ── */}
          {mode === "setup" && (
            <form onSubmit={handleSetup} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: "10px", padding: "0.75rem 1rem", fontSize: "0.8rem", color: "#92400e" }}>
                <strong>First-time setup:</strong> You can only create ONE admin account. After this, setup is permanently disabled. The Setup Secret is in <code>backend/.env</code> → <code>ADMIN_SETUP_SECRET</code>.
              </div>
              <div>
                <label style={labelStyle}>Full Name</label>
                <div style={inputWrapStyle}>
                  <User size={16} color="var(--text-light)" />
                  <input type="text" required placeholder="Admin Name" value={setupName} onChange={e => setSetupName(e.target.value)} style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Email Address</label>
                <div style={inputWrapStyle}>
                  <Mail size={16} color="var(--text-light)" />
                  <input type="email" required placeholder="admin@bizmitra.com" value={setupEmail} onChange={e => setSetupEmail(e.target.value)} style={inputStyle} autoComplete="email" />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Password (min 8 characters)</label>
                <div style={inputWrapStyle}>
                  <Lock size={16} color="var(--text-light)" />
                  <input type={showSetupPwd ? "text" : "password"} required minLength={8} placeholder="Create a strong password" value={setupPassword} onChange={e => setSetupPassword(e.target.value)} style={inputStyle} />
                  <button type="button" onClick={() => setShowSetupPwd(p => !p)} style={{ background: "none", border: "none", color: "var(--text-light)", cursor: "pointer", padding: "2px", display: "flex" }}>
                    {showSetupPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
              <div>
                <label style={labelStyle}>Confirm Password</label>
                <div style={inputWrapStyle}>
                  <Lock size={16} color="var(--text-light)" />
                  <input type="password" required placeholder="Repeat password" value={setupConfirm} onChange={e => setSetupConfirm(e.target.value)} style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Admin Setup Secret</label>
                <div style={inputWrapStyle}>
                  <KeyRound size={16} color="var(--text-light)" />
                  <input type="password" required placeholder="From backend/.env → ADMIN_SETUP_SECRET" value={setupSecret} onChange={e => setSetupSecret(e.target.value)} style={inputStyle} autoComplete="off" />
                </div>
              </div>
              <button type="submit" disabled={submitting || !backendStatus.online} style={{ ...btnPrimary, background: "linear-gradient(135deg, #873E50, #C48792)", opacity: (submitting || !backendStatus.online) ? 0.65 : 1, cursor: (submitting || !backendStatus.online) ? "not-allowed" : "pointer" }}>
                {submitting ? <><Loader2 size={17} style={{ animation: "spin 1s linear infinite" }} /> Creating account…</> : <><span>Create Admin Account</span><ArrowRight size={16} /></>}
              </button>
            </form>
          )}

          {/* Footer */}
          <div style={{ marginTop: "1.5rem", paddingTop: "1.1rem", borderTop: "1px solid #F9EDEE", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "5px", fontSize: "0.75rem", color: "var(--text-light)" }}>
              <ShieldCheck size={14} color={backendStatus.online ? "#10b981" : "var(--text-light)"} />
              <span style={{ color: backendStatus.online ? "#059669" : "var(--text-light)", fontWeight: 600 }}>
                {backendStatus.online ? "Backend connected" : "Backend offline"}
              </span>
            </div>
            <Link to="/" style={{ fontSize: "0.8rem", color: "#873E50", fontWeight: 600, display: "flex", alignItems: "center", gap: "4px" }}>
              <ArrowLeft size={12} /> Back to Store
            </Link>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
