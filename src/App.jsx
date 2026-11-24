// src/App.jsx
import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ShopProvider } from "./context/ShopContext";
import { UserProvider } from "./context/UserContext";
import { AdminProvider } from "./context/AdminContext";
import { ProductProvider } from "./context/ProductContext";

// Shared Components
import AnnouncementBar from "./components/common/AnnouncementBar";
import Navbar from "./components/common/Navbar";
import QuickViewModal from "./components/common/QuickViewModal";
import AuthModal from "./components/common/AuthModal";
import Toast from "./components/common/Toast";
import CustomerProtectedRoute from "./components/common/CustomerProtectedRoute";

// Store Pages
import HomePage from "./pages/HomePage";
import ShopPage from "./pages/ShopPage";
import CategoriesPage from "./pages/CategoriesPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import OrderConfirmationPage from "./pages/OrderConfirmationPage";
import MyOrdersPage from "./pages/MyOrdersPage";
import OrderDetailsPage from "./pages/OrderDetailsPage";
import WishlistPage from "./pages/WishlistPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import AccountPage from "./pages/AccountPage";

// Admin Pages & Protected Route
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import AdminDashboardPage from "./pages/admin/AdminDashboardPage";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";

// Scroll to top helper on page route change
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh" }}>
      {/* Customer Storefront Header: Only shown on public pages */}
      {!isAdminRoute && <AnnouncementBar />}
      {!isAdminRoute && <Navbar />}

      {/* Main Routing Container */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
        <Routes>
          {/* Public Storefront Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/categories" element={<CategoriesPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/wishlist" element={<WishlistPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Protected Customer Routes */}
          <Route
            path="/account"
            element={
              <CustomerProtectedRoute>
                <AccountPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/checkout"
            element={
              <CustomerProtectedRoute>
                <CheckoutPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/order-confirmation/:orderNumber"
            element={
              <CustomerProtectedRoute>
                <OrderConfirmationPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/my-orders"
            element={
              <CustomerProtectedRoute>
                <MyOrdersPage />
              </CustomerProtectedRoute>
            }
          />
          <Route
            path="/my-orders/:orderId"
            element={
              <CustomerProtectedRoute>
                <OrderDetailsPage />
              </CustomerProtectedRoute>
            }
          />

          {/* Single-Admin Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/login" element={<AdminLoginPage />} />
          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboardPage />
              </AdminProtectedRoute>
            }
          />

          {/* Fallback route */}
          <Route path="*" element={<HomePage />} />
        </Routes>
      </div>

      {/* Customer Storefront Modals: Only shown on public pages */}
      {!isAdminRoute && <QuickViewModal />}
      {!isAdminRoute && <AuthModal />}

      {/* System Toasts */}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ProductProvider>
      <UserProvider>
        <ShopProvider>
          <AdminProvider>
            <Router>
              <ScrollToTop />
              <AppContent />
            </Router>
          </AdminProvider>
        </ShopProvider>
      </UserProvider>
    </ProductProvider>
  );
}
