// src/pages/admin/AdminDashboardPage.jsx
import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { 
  ShieldCheck, 
  Database, 
  LogOut, 
  ShoppingBag, 
  Package, 
  Users, 
  ExternalLink, 
  Lock,
  Layers,
  Menu,
  X,
  TrendingUp,
  CreditCard,
  ArrowUpRight
} from "lucide-react";
import { useAdmin } from "../../context/AdminContext";
import { useShop } from "../../context/ShopContext";
import { adminApi } from "../../services/adminApi";
import AdminCustomerManagement from "../../components/admin/AdminCustomerManagement";
import AdminOrderManagement from "../../components/admin/AdminOrderManagement";
import AdminProductManagement from "../../components/admin/AdminProductManagement";

export default function AdminDashboardPage() {
  const { admin, logout } = useAdmin();
  const { showToast } = useShop();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");
  const [loggingOut, setLoggingOut] = useState(false);
  const [dashboardData, setDashboardData] = useState(null);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [dashboardError, setDashboardError] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState("");

  const loadDashboard = useCallback(async () => {
    try {
      setDashboardData(await adminApi.getDashboard());
    } catch (error) {
      setDashboardError(error.message || "Failed to load dashboard data.");
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "overview") loadDashboard();
  }, [activeTab, loadDashboard]);

  const stats = dashboardData?.stats || {
    totalProducts: 0,
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
  };
  const categories = dashboardData?.categories || [];
  const recentOrders = dashboardData?.recentOrders || [];
  const displayStat = (value) => dashboardError
    ? "—"
    : dashboardLoading
      ? "…"
      : Number(value || 0).toLocaleString("en-IN");
  const categoryCount = dashboardError ? "—" : dashboardLoading ? "…" : categories.length;
  const pageTitles = {
    overview: "Dashboard Overview",
    products: "Product Catalog",
    customers: "Customer Management",
    orders: "Order Management",
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } catch (error) {
      showToast(error.message || "Admin logout failed. Please retry.", "error");
    } finally {
      navigate("/admin/login");
    }
  };

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#F9EDEE", color: "var(--text-main)" }}>
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(85, 35, 51, 0.6)",
            backdropFilter: "blur(4px)",
            zIndex: 998,
          }}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        style={{
          width: "260px",
          background: "linear-gradient(180deg, #873E50 0%, #552333 100%)",
          color: "#ffffff",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
          position: "sticky",
          top: 0,
          height: "100vh",
          zIndex: 999,
          transition: "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
          boxShadow: "var(--shadow-lg)",
        }}
        className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}
      >
        {/* Sidebar Brand Header */}
        <div
          style={{
            padding: "1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <div
              style={{
                width: "40px",
                height: "40px",
                borderRadius: "10px",
                background: "var(--soft-rose)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--deep-burgundy)",
                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.2)",
              }}
            >
              <ShoppingBag size={22} />
            </div>
            <div>
              <div style={{ fontSize: "1.25rem", fontWeight: 800, lineHeight: 1.1 }}>
                Biz<span style={{ color: "var(--accent)" }}>Mitra</span>
              </div>
              <span
                style={{
                  fontSize: "0.68rem",
                  letterSpacing: "0.08em",
                  color: "var(--soft-rose)",
                  textTransform: "uppercase",
                  fontWeight: 700,
                }}
              >
                Admin Suite
              </span>
            </div>
          </div>

          {/* Close icon for mobile */}
          <button
            onClick={() => setSidebarOpen(false)}
            style={{
              display: "none",
              color: "#E8C5CA",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "4px",
            }}
            id="sidebar-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        {/* Navigation Links */}
        <nav style={{ padding: "1.25rem 0.85rem", flex: 1, display: "flex", flexDirection: "column", gap: "4px" }}>
          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--soft-rose)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "0.5rem 0.75rem" }}>
            Core Management
          </div>

          <button
            type="button"
            onClick={() => {
              setSidebarOpen(false);
              if (activeTab === "overview") {
                setDashboardLoading(true);
                setDashboardError("");
                loadDashboard();
              } else {
                setDashboardLoading(true);
                setDashboardError("");
                setActiveTab("overview");
              }
            }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              color: activeTab === "overview" ? "#ffffff" : "var(--soft-rose)",
              background: activeTab === "overview" ? "rgba(196, 135, 146, 0.2)" : "transparent",
              border: activeTab === "overview" ? "1px solid rgba(196, 135, 146, 0.4)" : "1px solid transparent",
              fontWeight: 600,
              fontSize: "0.9rem",
              cursor: "pointer",
              textAlign: "left",
              width: "100%",
              transition: "var(--transition)",
            }}
          >
            <TrendingUp size={18} color={activeTab === "overview" ? "var(--accent)" : "currentColor"} />
            <span>Dashboard Overview</span>
          </button>

          {[
            { id: "products", label: "Products Catalog", icon: Package, count: stats.totalProducts },
            { id: "customers", label: "Customers", icon: Users, count: stats.totalCustomers },
            { id: "orders", label: "Orders", icon: ShoppingBag, count: stats.totalOrders },
          ].map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              onClick={() => { setActiveTab(id); setSidebarOpen(false); }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.75rem 1rem",
                borderRadius: "var(--radius-md)",
                color: activeTab === id ? "#ffffff" : "var(--soft-rose)",
                background: activeTab === id ? "rgba(196, 135, 146, 0.2)" : "transparent",
                border: activeTab === id ? "1px solid rgba(196, 135, 146, 0.4)" : "1px solid transparent",
                fontWeight: 600,
                fontSize: "0.9rem",
                cursor: "pointer",
                textAlign: "left",
                width: "100%",
                transition: "var(--transition)",
              }}
            >
              <span style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <Icon size={18} color={activeTab === id ? "var(--accent)" : "currentColor"} />
                <span>{label}</span>
              </span>
              <span style={{ fontSize: "0.75rem", background: "rgba(255, 255, 255, 0.1)", padding: "2px 6px", borderRadius: "4px" }}>
                {displayStat(count)}
              </span>
            </button>
          ))}

          <Link
            to="/categories"
            target="_blank"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              color: "var(--soft-rose)",
              fontWeight: 600,
              fontSize: "0.9rem",
              textDecoration: "none",
              transition: "var(--transition)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "#fff"; e.currentTarget.style.background = "rgba(255,255,255,0.06)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--soft-rose)"; e.currentTarget.style.background = "transparent"; }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <Layers size={18} />
              <span>Store Categories</span>
            </div>
            <span style={{ fontSize: "0.75rem", background: "rgba(255, 255, 255, 0.1)", padding: "2px 6px", borderRadius: "4px" }}>
              {categoryCount}
            </span>
          </Link>

          <div style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--soft-rose)", textTransform: "uppercase", letterSpacing: "0.08em", padding: "1rem 0.75rem 0.5rem" }}>
            External Shortcuts
          </div>

          <Link
            to="/"
            target="_blank"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              padding: "0.75rem 1rem",
              borderRadius: "var(--radius-md)",
              color: "var(--soft-rose)",
              fontWeight: 600,
              fontSize: "0.9rem",
              textDecoration: "none",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.color = "var(--accent)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.color = "var(--soft-rose)"; }}
          >
            <ExternalLink size={18} />
            <span>Live Storefront</span>
          </Link>
        </nav>

        {/* Sidebar Footer with Admin Profile and Logout */}
        <div
          style={{
            padding: "1.25rem",
            borderTop: "1px solid rgba(255, 255, 255, 0.08)",
            background: "rgba(0, 0, 0, 0.2)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "1rem" }}>
            <div
              style={{
                width: "38px",
                height: "38px",
                borderRadius: "50%",
                background: "var(--accent)",
                color: "var(--primary-dark)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "0.95rem",
              }}
            >
              {admin?.name?.charAt(0).toUpperCase() || "A"}
            </div>
            <div style={{ overflow: "hidden", flex: 1 }}>
              <div style={{ fontSize: "0.88rem", fontWeight: 700, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {admin?.name || "Administrator"}
              </div>
              <div style={{ fontSize: "0.75rem", color: "var(--soft-rose)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {admin?.email}
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            disabled={loggingOut}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "8px",
              padding: "0.6rem 0.85rem",
              borderRadius: "var(--radius-md)",
              background: "rgba(239, 68, 68, 0.15)",
              color: "#fca5a5",
              border: "1px solid rgba(239, 68, 68, 0.3)",
              fontWeight: 600,
              fontSize: "0.85rem",
              cursor: "pointer",
              transition: "var(--transition)",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239, 68, 68, 0.25)"; e.currentTarget.style.color = "#ffffff"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239, 68, 68, 0.15)"; e.currentTarget.style.color = "#fca5a5"; }}
          >
            <LogOut size={16} />
            <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
          </button>
        </div>
      </aside>

      {/* Main Administrative Workspace */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Top Header Bar */}
        <header
          style={{
            background: "#ffffff",
            borderBottom: "1px solid var(--border)",
            padding: "0.85rem 1.5rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            position: "sticky",
            top: 0,
            zIndex: 90,
            boxShadow: "0 1px 3px rgba(0, 0, 0, 0.05)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {/* Mobile Hamburger Button */}
            <button
              onClick={() => setSidebarOpen(true)}
              style={{
                display: "none",
                background: "none",
                border: "none",
                color: "var(--primary)",
                cursor: "pointer",
                padding: "6px",
              }}
              id="admin-mobile-toggle"
              aria-label="Toggle navigation menu"
            >
              <Menu size={22} />
            </button>

            <h2 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
              {pageTitles[activeTab]}
            </h2>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            {/* MongoDB Atlas Connection Status Pill */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                background: "#ecfdf5",
                color: "#059669",
                border: "1px solid #a7f3d0",
                padding: "0.35rem 0.85rem",
                borderRadius: "var(--radius-full)",
                fontSize: "0.78rem",
                fontWeight: 700,
              }}
              title="MongoDB Atlas database active and authenticated"
            >
              <Database size={14} color="#059669" />
              <span>Atlas: Cluster0 (bizmitra)</span>
            </div>

            {/* Admin Profile Pill */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "8px",
                padding: "0.35rem 0.75rem",
                borderRadius: "var(--radius-full)",
                background: "var(--bg-main)",
                border: "1px solid var(--border)",
              }}
            >
              <ShieldCheck size={16} color="var(--accent)" />
              <span style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--primary)" }}>
                {admin?.name?.split(" ")[0] || "Admin"}
              </span>
            </div>
          </div>
        </header>

        {/* Dashboard Content Container */}
        <main style={{ padding: "1.75rem 1.5rem 3rem", flex: 1 }}>
          {activeTab === "overview" && dashboardError && (
            <div role="alert" style={{ marginBottom: "1rem", padding: "0.85rem 1rem", borderRadius: "var(--radius-md)", color: "#991b1b", background: "#fef2f2" }}>
              {dashboardError} <button type="button" onClick={() => { setDashboardLoading(true); setDashboardError(""); loadDashboard(); }} style={{ marginLeft: 8, cursor: "pointer" }}>Retry</button>
            </div>
          )}
          {activeTab === "overview" && dashboardLoading && (
            <p role="status" style={{ color: "var(--text-muted)" }}>Loading live dashboard data...</p>
          )}
          {activeTab === "overview" && (
            <>
          {/* Welcome Greeting Banner */}
          <div
            style={{
              background: "var(--deep-burgundy)",
              borderRadius: "var(--radius-lg)",
              padding: "1.75rem 2rem",
              color: "#ffffff",
              marginBottom: "1.75rem",
              boxShadow: "var(--shadow-md)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "1rem",
            }}
          >
            <div>
              <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--accent)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                Authentication Active
              </div>
              <h1 style={{ fontSize: "1.65rem", fontWeight: 800, margin: "0 0 4px" }}>
                Welcome, {admin?.name || "Administrator"}
              </h1>
              <p style={{ color: "#E8C5CA", fontSize: "0.88rem", margin: 0 }}>
                Logged in as <strong>{admin?.email}</strong> with full single-admin privileges on <strong>bizmitra.admins</strong>.
              </p>
            </div>

            <div style={{ display: "flex", gap: "0.75rem" }}>
              <Link
                to="/shop"
                target="_blank"
                className="btn btn-accent btn-sm"
                style={{ fontWeight: 700 }}
              >
                <span>Live Catalog</span>
                <ArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          {/* Metric Overview Cards Grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "1.25rem",
              marginBottom: "2rem",
            }}
          >
            {/* Card 1: Total Products */}
            <div
              style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Total Products
                </span>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Package size={20} />
                </div>
              </div>
              <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1 }}>
                {displayStat(stats.totalProducts)}
              </div>
              <div style={{ fontSize: "0.78rem", color: "#059669", fontWeight: 600, marginTop: "6px" }}>
                ✓ Across {categoryCount} database categories
              </div>
            </div>

            {/* Card 2: Total Customers */}
            <div
              style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Total Customers
                </span>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "var(--accent-light)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <Users size={20} />
                </div>
              </div>
              <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1 }}>
                {displayStat(stats.totalCustomers)}
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600, marginTop: "6px" }}>
                Registered customer accounts
              </div>
            </div>

            {/* Card 3: Total Orders */}
            <div
              style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Total Orders
                </span>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "var(--primary-subtle)", color: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <ShoppingBag size={20} />
                </div>
              </div>
              <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1 }}>
                {displayStat(stats.totalOrders)}
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600, marginTop: "6px" }}>
                All customer orders
              </div>
            </div>

            {/* Card 4: Gross Sales Volume */}
            <div
              style={{
                background: "#ffffff",
                padding: "1.5rem",
                borderRadius: "var(--radius-lg)",
                border: "1px solid var(--border)",
                boxShadow: "var(--shadow-sm)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.75rem" }}>
                <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
                  Paid Revenue
                </span>
                <div style={{ width: "38px", height: "38px", borderRadius: "10px", background: "var(--accent-light)", color: "var(--accent)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <CreditCard size={20} />
                </div>
              </div>
              <div style={{ fontSize: "1.9rem", fontWeight: 800, color: "var(--primary)", lineHeight: 1 }}>
                {dashboardError ? "—" : dashboardLoading ? "…" : `₹${Number(stats.totalRevenue || 0).toLocaleString("en-IN")}`}
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600, marginTop: "6px" }}>
                Paid, non-cancelled orders only
              </div>
            </div>
          </div>

          {/* Recent Orders Section */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              boxShadow: "var(--shadow-sm)",
              overflow: "hidden",
              marginBottom: "2rem",
            }}
          >
            <div
              style={{
                padding: "1.25rem 1.5rem",
                borderBottom: "1px solid var(--border)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
              }}
            >
              <div>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                  Recent Orders
                </h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.82rem", margin: "2px 0 0" }}>
                  Latest orders loaded from the database
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <span style={{ fontSize: "0.78rem", color: "var(--text-muted)", fontWeight: 600 }}>Status:</span>
                <span style={{ background: "var(--primary-subtle)", color: "var(--primary)", padding: "2px 8px", borderRadius: "4px", fontSize: "0.75rem", fontWeight: 700 }}>
                  {dashboardError ? "Unavailable" : dashboardLoading ? "Loading" : `${recentOrders.length} recent`}
                </span>
              </div>
            </div>

            {/* Responsive Table Container */}
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left", fontSize: "0.88rem" }}>
                <thead>
                  <tr style={{ background: "var(--bg-main)", color: "var(--text-muted)", fontSize: "0.78rem", textTransform: "uppercase", letterSpacing: "0.05em", borderBottom: "1px solid var(--border)" }}>
                    <th style={{ padding: "0.85rem 1.25rem" }}>Order Reference</th>
                    <th style={{ padding: "0.85rem 1rem" }}>Customer</th>
                    <th style={{ padding: "0.85rem 1rem" }}>Date</th>
                    <th style={{ padding: "0.85rem 1rem" }}>Payment</th>
                    <th style={{ padding: "0.85rem 1rem" }}>Status</th>
                    <th style={{ padding: "0.85rem 1.25rem", textAlign: "right" }}>Total Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {dashboardError ? (
                    <tr><td colSpan={6} style={{ padding: "1.25rem", textAlign: "center", color: "#991b1b" }}>Recent orders could not be loaded.</td></tr>
                  ) : dashboardLoading ? (
                    <tr><td colSpan={6} style={{ padding: "1.25rem", textAlign: "center", color: "var(--text-muted)" }}>Loading recent orders...</td></tr>
                  ) : recentOrders.length === 0 ? (
                    <tr><td colSpan={6} style={{ padding: "1.25rem", textAlign: "center", color: "var(--text-muted)" }}>No orders have been placed yet.</td></tr>
                  ) : recentOrders.map((order) => {
                    const isDelivered = order.orderStatus === "Delivered";
                    const isInTransit = ["Shipped", "Out for Delivery"].includes(order.orderStatus);
                    const isCancelled = order.orderStatus === "Cancelled";

                    return (
                      <tr key={order.orderId} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.15s", cursor: "pointer" }} onClick={() => { setSelectedOrderId(order.orderId); setActiveTab("orders"); }}>
                        <td style={{ padding: "1rem 1.25rem", fontWeight: 700, color: "var(--primary)" }}>
                          <span style={{ fontFamily: "monospace", fontSize: "0.92rem" }}>{order.orderNumber}</span>
                        </td>
                        <td style={{ padding: "1rem 1rem" }}>
                          <div style={{ fontWeight: 600, color: "var(--text-main)" }}>{order.customerName}</div>
                          <div style={{ fontSize: "0.76rem", color: "var(--text-muted)" }}>{order.customerEmail}</div>
                        </td>
                        <td style={{ padding: "1rem 1rem", color: "var(--text-muted)", fontSize: "0.82rem" }}>
                          {order.orderDate ? new Date(order.orderDate).toLocaleString("en-IN") : "—"}
                        </td>
                        <td style={{ padding: "1rem 1rem", fontSize: "0.82rem" }}>
                          {order.paymentMethod} · {order.paymentStatus}
                        </td>
                        <td style={{ padding: "1rem 1rem" }}>
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                              padding: "0.2rem 0.6rem",
                              borderRadius: "var(--radius-full)",
                              fontSize: "0.75rem",
                              fontWeight: 700,
                              background: isDelivered ? "#dcfce7" : isCancelled ? "#fee2e2" : isInTransit ? "var(--blush-pink)" : "#fef3c7",
                              color: isDelivered ? "#15803d" : isCancelled ? "#991b1b" : isInTransit ? "var(--deep-burgundy)" : "#b45309",
                            }}
                          >
                            {isDelivered && "✓ "}
                            {order.orderStatus}
                          </span>
                        </td>
                        <td style={{ padding: "1rem 1.25rem", textAlign: "right", fontWeight: 800, color: "var(--primary)" }}>
                          ₹{Number(order.totalAmount || 0).toLocaleString("en-IN")}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              padding: "1.25rem 1.5rem",
              boxShadow: "var(--shadow-sm)",
              marginBottom: "2rem",
            }}
          >
            <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--primary)", margin: "0 0 1rem" }}>
              Product Categories
            </h3>
            {dashboardError ? (
              <p role="alert" style={{ color: "#991b1b", margin: 0 }}>Product categories could not be loaded.</p>
            ) : dashboardLoading ? (
              <p role="status" style={{ color: "var(--text-muted)", margin: 0 }}>Loading categories...</p>
            ) : categories.length === 0 ? (
              <p style={{ color: "var(--text-muted)", margin: 0 }}>No product categories are in the database yet.</p>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.75rem" }}>
                {categories.map((category) => (
                  <div key={category.name} style={{ border: "1px solid var(--border)", borderRadius: "var(--radius-md)", padding: "0.8rem 1rem", display: "flex", justifyContent: "space-between", gap: "1rem" }}>
                    <span style={{ fontWeight: 700, color: "var(--text-main)" }}>{category.name}</span>
                    <span style={{ color: "var(--text-muted)" }}>{category.productCount} products</span>
                  </div>
                ))}
              </div>
            )}
            {dashboardData?.revenueDefinition && (
              <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", margin: "1rem 0 0" }}>{dashboardData.revenueDefinition}</p>
            )}
          </div>

          {/* Security & Database Status Card */}
          <div
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-lg)",
              border: "1px solid var(--border)",
              padding: "1.5rem",
              boxShadow: "var(--shadow-sm)",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1.5rem",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "0.5rem" }}>
                <Lock size={18} color="var(--primary)" />
                <h4 style={{ fontSize: "1rem", fontWeight: 800, color: "var(--primary)", margin: 0 }}>
                  Permanent Sole Administrator Lock
                </h4>
              </div>
              <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", lineHeight: 1.5, margin: 0 }}>
                BizMitra is protected by a database-level unique index on <code>adminSlot</code> in MongoDB Atlas. Public administrative signup is permanently disabled.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "6px", fontSize: "0.82rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>MongoDB Collection:</span>
                <strong>bizmitra.admins</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Password Hashing:</span>
                <strong style={{ color: "#059669" }}>bcryptjs (12 salt rounds)</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: "var(--text-muted)" }}>Session Expiration:</span>
                <strong>7 Days (JWT HttpOnly)</strong>
              </div>
            </div>
          </div>
            </>
          )}
          {activeTab === "products" && <AdminProductManagement />}
          {activeTab === "customers" && <AdminCustomerManagement />}
          {activeTab === "orders" && <AdminOrderManagement initialSelectedOrderId={selectedOrderId} />}
        </main>
      </div>
    </div>
  );
}
