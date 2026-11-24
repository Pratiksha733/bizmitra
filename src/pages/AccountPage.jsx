// src/pages/AccountPage.jsx
import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  User, 
  Mail, 
  Phone,
  MapPin,
  ShieldCheck, 
  Calendar, 
  ShoppingBag, 
  Heart, 
  LogOut, 
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  Save,
  KeyRound
} from "lucide-react";
import { useUser } from "../context/UserContext";
import { useShop } from "../context/ShopContext";

export default function AccountPage() {
  const { user, updateProfile, changePassword, logout } = useUser();
  const { cartCount, wishlistCount, showToast } = useShop();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("profile"); // "profile" | "security" | "overview"

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");

  // Security Form State
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // Initialize profile form with user data
  useEffect(() => {
    if (user) {
      setProfileForm({
        name: user.name || "",
        phone: user.phone || "",
        street: user.address?.street || "",
        city: user.address?.city || "",
        state: user.address?.state || "",
        pincode: user.address?.pincode || "",
      });
    }
  }, [user]);

  const handleProfileChange = (e) => {
    const { name, value } = e.target;
    setProfileForm((prev) => ({ ...prev, [name]: value }));
    if (profileError) setProfileError("");
    if (profileSuccess) setProfileSuccess("");
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    if (!profileForm.name.trim() || profileForm.name.trim().length < 2) {
      setProfileError("Full name must be at least 2 characters.");
      return;
    }

    setProfileSaving(true);
    try {
      await updateProfile({
        name: profileForm.name,
        phone: profileForm.phone,
        address: {
          street: profileForm.street,
          city: profileForm.city,
          state: profileForm.state,
          pincode: profileForm.pincode,
        },
      });
      setProfileSuccess("Your profile details have been saved successfully.");
      showToast("Profile updated successfully!", "success");
    } catch (err) {
      setProfileError(err.message || "Failed to update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm((prev) => ({ ...prev, [name]: value }));
    if (passwordError) setPasswordError("");
    if (passwordSuccess) setPasswordSuccess("");
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (!passwordForm.currentPassword) {
      setPasswordError("Please enter your current password.");
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (passwordForm.currentPassword === passwordForm.newPassword) {
      setPasswordError("New password cannot be the same as your current password.");
      return;
    }

    setPasswordSaving(true);
    try {
      await changePassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });
      setPasswordSuccess("Password updated successfully.");
      showToast("Password updated successfully!", "success");
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordError(err.message || "Failed to change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("Signed out successfully.", "info");
    navigate("/");
  };

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "Verified Member";

  return (
    <div style={{ background: "var(--bg-main)", minHeight: "85vh", padding: "2.5rem 0 4.5rem" }}>
      <div className="container" style={{ maxWidth: "1020px" }}>
        {/* Breadcrumb Header */}
        <div style={{ marginBottom: "2rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "0.85rem", color: "var(--text-muted)", marginBottom: "0.5rem" }}>
            <Link to="/" style={{ color: "var(--text-muted)" }}>Home</Link>
            <span>/</span>
            <span style={{ color: "var(--primary)", fontWeight: 600 }}>My Account</span>
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                My Account
              </h1>
              <p style={{ color: "var(--text-muted)", fontSize: "0.92rem", marginTop: "4px" }}>
                Manage your profile, shipping address, and password securely.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="btn btn-outline btn-sm"
              style={{ color: "#ef4444", borderColor: "#fecaca" }}
            >
              <LogOut size={15} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* User Hero Banner */}
        <div
          style={{
            background: "var(--deep-burgundy)",
            borderRadius: "var(--radius-lg)",
            padding: "1.75rem 2rem",
            color: "#ffffff",
            marginBottom: "2rem",
            boxShadow: "var(--shadow-md)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.25rem",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
            <div
              style={{
                width: "64px",
                height: "64px",
                borderRadius: "50%",
                background: "var(--accent)",
                color: "var(--primary-dark)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.6rem",
                fontWeight: 800,
                boxShadow: "0 4px 10px rgba(0,0,0,0.2)",
              }}
            >
              {user?.name?.charAt(0).toUpperCase() || "U"}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h2 style={{ fontSize: "1.45rem", fontWeight: 800, margin: 0 }}>
                  {user?.name || "Customer"}
                </h2>
                <span
                  style={{
                    background: "rgba(16, 185, 129, 0.2)",
                    color: "#a7f3d0",
                    border: "1px solid rgba(16, 185, 129, 0.4)",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: "9999px",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                  }}
                >
                  <ShieldCheck size={12} /> Verified Customer
                </span>
              </div>
              <p style={{ color: "#E8C5CA", fontSize: "0.88rem", margin: "4px 0 0" }}>
                {user?.email}
              </p>
            </div>
          </div>

          <div style={{ fontSize: "0.82rem", color: "#E8C5CA", display: "flex", alignItems: "center", gap: "6px" }}>
            <Calendar size={15} color="var(--accent)" />
            <span>Member since: <strong>{memberSince}</strong></span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          style={{
            display: "flex",
            gap: "0.5rem",
            borderBottom: "2px solid var(--border)",
            marginBottom: "2rem",
            overflowX: "auto",
            paddingBottom: "2px",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            style={{
              padding: "0.75rem 1.25rem",
              border: "none",
              borderBottom: activeTab === "profile" ? "3px solid var(--primary)" : "3px solid transparent",
              background: "none",
              color: activeTab === "profile" ? "var(--primary)" : "var(--text-muted)",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "var(--transition)",
              marginBottom: "-2px",
              whiteSpace: "nowrap",
            }}
          >
            <User size={18} />
            <span>Profile & Address</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("security")}
            style={{
              padding: "0.75rem 1.25rem",
              border: "none",
              borderBottom: activeTab === "security" ? "3px solid var(--primary)" : "3px solid transparent",
              background: "none",
              color: activeTab === "security" ? "var(--primary)" : "var(--text-muted)",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "var(--transition)",
              marginBottom: "-2px",
              whiteSpace: "nowrap",
            }}
          >
            <KeyRound size={18} />
            <span>Change Password</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("overview")}
            style={{
              padding: "0.75rem 1.25rem",
              border: "none",
              borderBottom: activeTab === "overview" ? "3px solid var(--primary)" : "3px solid transparent",
              background: "none",
              color: activeTab === "overview" ? "var(--primary)" : "var(--text-muted)",
              fontWeight: 700,
              fontSize: "0.95rem",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: "8px",
              transition: "var(--transition)",
              marginBottom: "-2px",
              whiteSpace: "nowrap",
            }}
          >
            <ShoppingBag size={18} />
            <span>Shortcuts & Activity</span>
          </button>
        </div>

        {/* Tab 1: Profile & Address */}
        {activeTab === "profile" && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              padding: "2rem",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-sm)",
            }}
          >
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                Personal Information & Delivery Address
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "4px" }}>
                Update your contact details and default delivery address for faster checkout.
              </p>
            </div>

            {/* Success Message Banner */}
            {profileSuccess && (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #86efac",
                  color: "#15803d",
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--radius-md)",
                  marginBottom: "1.5rem",
                  fontSize: "0.88rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />
                <span>{profileSuccess}</span>
              </div>
            )}

            {/* Error Message Banner */}
            {profileError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fca5a5",
                  color: "#b91c1c",
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--radius-md)",
                  marginBottom: "1.5rem",
                  fontSize: "0.88rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
                <span>{profileError}</span>
              </div>
            )}

            <form onSubmit={handleProfileSubmit}>
              {/* Row 1: Name and Email */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem", marginBottom: "1.25rem" }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                    Full Name *
                  </label>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 0.85rem", background: "var(--bg-main)" }}>
                    <User size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                    <input
                      type="text"
                      name="name"
                      required
                      value={profileForm.name}
                      onChange={handleProfileChange}
                      placeholder="Your full name"
                      style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.92rem", outline: "none" }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                    Email Address (Account Identifier)
                  </label>
                  <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 0.85rem", background: "#F9EDEE", cursor: "not-allowed" }}>
                    <Mail size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                    <input
                      type="email"
                      disabled
                      value={user?.email || ""}
                      title="Email address is permanent and cannot be edited"
                      style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.92rem", color: "#705961", outline: "none", cursor: "not-allowed" }}
                    />
                  </div>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", marginTop: "4px", display: "block" }}>
                    Email is permanently bound to your account and cannot be modified.
                  </span>
                </div>
              </div>

              {/* Row 2: Phone Number */}
              <div style={{ marginBottom: "1.75rem" }}>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                  Phone Number
                </label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 0.85rem", background: "var(--bg-main)", maxWidth: "420px" }}>
                  <Phone size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                  <input
                    type="tel"
                    name="phone"
                    value={profileForm.phone}
                    onChange={handleProfileChange}
                    placeholder="e.g. +91 9876543210"
                    style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.92rem", outline: "none" }}
                  />
                </div>
              </div>

              {/* Section 2: Address Information */}
              <div style={{ paddingTop: "1.25rem", borderTop: "1px solid var(--border)", marginBottom: "1.5rem" }}>
                <h4 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--primary)", display: "flex", alignItems: "center", gap: "6px", marginBottom: "1rem" }}>
                  <MapPin size={18} color="var(--accent)" />
                  <span>Delivery Address</span>
                </h4>

                <div style={{ marginBottom: "1.25rem" }}>
                  <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                    Street Address / Flat / Landmark
                  </label>
                  <input
                    type="text"
                    name="street"
                    value={profileForm.street}
                    onChange={handleProfileChange}
                    placeholder="Flat 402, Lotus Residency, MG Road"
                    style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)", fontSize: "0.92rem", outline: "none" }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "1rem" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={profileForm.city}
                      onChange={handleProfileChange}
                      placeholder="e.g. Bengaluru"
                      style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)", fontSize: "0.92rem", outline: "none" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={profileForm.state}
                      onChange={handleProfileChange}
                      placeholder="e.g. Karnataka"
                      style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)", fontSize: "0.92rem", outline: "none" }}
                    />
                  </div>

                  <div>
                    <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                      PIN Code
                    </label>
                    <input
                      type="text"
                      name="pincode"
                      value={profileForm.pincode}
                      onChange={handleProfileChange}
                      placeholder="e.g. 560001"
                      style={{ width: "100%", padding: "0.65rem 0.85rem", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", background: "var(--bg-main)", fontSize: "0.92rem", outline: "none" }}
                    />
                  </div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end" }}>
                <button
                  type="submit"
                  disabled={profileSaving}
                  className="btn btn-primary"
                  style={{ minWidth: "160px", fontWeight: 700 }}
                >
                  {profileSaving ? (
                    <>
                      <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                      <span>Saving Changes...</span>
                    </>
                  ) : (
                    <>
                      <Save size={16} />
                      <span>Save Profile</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 2: Security & Password */}
        {activeTab === "security" && (
          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              padding: "2rem",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-sm)",
              maxWidth: "600px",
            }}
          >
            <div style={{ marginBottom: "1.5rem" }}>
              <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                Change Account Password
              </h3>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginTop: "4px" }}>
                Enter your current password to verify identity, then establish a new secure password.
              </p>
            </div>

            {/* Password Success Banner */}
            {passwordSuccess && (
              <div
                style={{
                  background: "#f0fdf4",
                  border: "1px solid #86efac",
                  color: "#15803d",
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--radius-md)",
                  marginBottom: "1.5rem",
                  fontSize: "0.88rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <CheckCircle2 size={18} color="#16a34a" style={{ flexShrink: 0 }} />
                <span>{passwordSuccess}</span>
              </div>
            )}

            {/* Password Error Banner */}
            {passwordError && (
              <div
                style={{
                  background: "#fef2f2",
                  border: "1px solid #fca5a5",
                  color: "#b91c1c",
                  padding: "0.85rem 1rem",
                  borderRadius: "var(--radius-md)",
                  marginBottom: "1.5rem",
                  fontSize: "0.88rem",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <AlertCircle size={18} color="#dc2626" style={{ flexShrink: 0 }} />
                <span>{passwordError}</span>
              </div>
            )}

            <form onSubmit={handlePasswordSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              {/* Current Password */}
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                  Current Password *
                </label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 0.85rem", background: "var(--bg-main)" }}>
                  <Lock size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    name="currentPassword"
                    required
                    value={passwordForm.currentPassword}
                    onChange={handlePasswordChange}
                    placeholder="Enter existing password"
                    style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.92rem", outline: "none" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword((prev) => !prev)}
                    style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "2px", display: "flex" }}
                    tabIndex={-1}
                  >
                    {showCurrentPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                  New Password * <span style={{ fontWeight: 400, color: "var(--text-muted)" }}>(min 8 characters)</span>
                </label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 0.85rem", background: "var(--bg-main)" }}>
                  <Lock size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                  <input
                    type={showNewPassword ? "text" : "password"}
                    name="newPassword"
                    required
                    minLength={8}
                    value={passwordForm.newPassword}
                    onChange={handlePasswordChange}
                    placeholder="Create a strong new password"
                    style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.92rem", outline: "none" }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((prev) => !prev)}
                    style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: "2px", display: "flex" }}
                    tabIndex={-1}
                  >
                    {showNewPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {/* Confirm New Password */}
              <div>
                <label style={{ display: "block", fontSize: "0.82rem", fontWeight: 700, color: "var(--text-main)", marginBottom: "6px" }}>
                  Confirm New Password *
                </label>
                <div style={{ display: "flex", alignItems: "center", border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.65rem 0.85rem", background: "var(--bg-main)" }}>
                  <Lock size={16} color="var(--text-muted)" style={{ marginRight: "8px" }} />
                  <input
                    type="password"
                    name="confirmPassword"
                    required
                    value={passwordForm.confirmPassword}
                    onChange={handlePasswordChange}
                    placeholder="Repeat new password"
                    style={{ border: "none", background: "transparent", width: "100%", fontSize: "0.92rem", outline: "none" }}
                  />
                </div>
              </div>

              <div style={{ marginTop: "0.5rem" }}>
                <button
                  type="submit"
                  disabled={passwordSaving}
                  className="btn btn-primary"
                  style={{ width: "100%", fontWeight: 700 }}
                >
                  {passwordSaving ? (
                    <>
                      <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                      <span>Updating Password...</span>
                    </>
                  ) : (
                    <>
                      <KeyRound size={16} />
                      <span>Update Password</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 3: Shortcuts & Activity */}
        {activeTab === "overview" && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.5rem" }}>
            {/* Wishlist Shortcut Card */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "var(--radius-lg)",
                padding: "1.75rem",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Heart size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0, color: "var(--primary)" }}>Saved Wishlist</h3>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{wishlistCount} items saved</span>
                  </div>
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5, margin: "0 0 1.25rem" }}>
                  Review your saved items, watch for price discounts, and move products directly to your cart.
                </p>
              </div>

              <Link to="/wishlist" className="btn btn-outline" style={{ width: "100%", justifyContent: "center" }}>
                <span>View Wishlist</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            {/* Cart Shortcut Card */}
            <div
              style={{
                background: "#ffffff",
                borderRadius: "var(--radius-lg)",
                padding: "1.75rem",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "var(--accent-light)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <ShoppingBag size={24} />
                  </div>
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 800, margin: 0, color: "var(--primary)" }}>Shopping Cart</h3>
                    <span style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>{cartCount} items in cart</span>
                  </div>
                </div>
                <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.5, margin: "0 0 1.25rem" }}>
                  Review items ready for checkout, apply promo coupon codes, and proceed to secure order placement.
                </p>
              </div>

              <Link to="/cart" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                <span>Proceed to Cart</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
