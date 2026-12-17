// src/services/adminApi.js
import { API_ROOT } from "./config";

const API_BASE_URL = `${API_ROOT}/api/admin`;
const HEALTH_URL = `${API_ROOT}/api/health`;

/**
 * Helper to retrieve stored admin JWT token
 */
const getAuthHeaders = () => {
  const token = localStorage.getItem("bizmitra_admin_jwt");
  const headers = {
    "Content-Type": "application/json",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
};

const request = async (path, options = {}) => {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: { ...getAuthHeaders(), ...options.headers },
    credentials: "include",
  });
  let data;
  try {
    data = await res.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }
  if (!res.ok) throw new Error(data.message || "Admin request failed.");
  return data;
};

const queryString = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") query.set(key, String(value));
  });
  const value = query.toString();
  return value ? `?${value}` : "";
};

export const adminApi = {
  /**
   * Diagnostic backend health check
   */
  async checkHealth() {
    try {
      const res = await fetch(HEALTH_URL);
      return await res.json();
    } catch (err) {
      return { status: "offline", error: err.message };
    }
  },

  /**
   * Check if the single admin is already configured
   */
  async checkSetupStatus() {
    const res = await fetch(`${API_BASE_URL}/setup-status`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to check setup status");
    return data;
  },

  /**
   * One-time initial admin registration
   */
  async setupAdmin({ name, email, password, setupSecret }) {
    const res = await fetch(`${API_BASE_URL}/setup`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // For HttpOnly cookie
      body: JSON.stringify({ name, email, password, setupSecret }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to complete admin setup");
    return data;
  },

  /**
   * Admin Login
   */
  async loginAdmin({ email, password }) {
    const res = await fetch(`${API_BASE_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include", // For HttpOnly cookie
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to log in as admin");
    return data;
  },

  /**
   * Recover access to the existing admin account
   */
  async recoverAdmin({ email, password, confirmPassword, recoverySecret }) {
    const res = await fetch(`${API_BASE_URL}/recover`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password, confirmPassword, recoverySecret }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to recover admin account");
    return data;
  },

  /**
   * Admin Logout
   */
  async logoutAdmin() {
    const res = await fetch(`${API_BASE_URL}/logout`, {
      method: "POST",
      headers: getAuthHeaders(),
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Admin logout failed.");
    return data;
  },

  /**
   * Fetch current authenticated admin profile
   */
  async getProfile() {
    const res = await fetch(`${API_BASE_URL}/me`, {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch admin profile");
    return data;
  },

  getDashboard() {
    return request("/dashboard");
  },

  getCustomers(params) {
    return request(`/customers${queryString(params)}`);
  },

  getCustomer(customerId, params) {
    return request(`/customers/${encodeURIComponent(customerId)}${queryString(params)}`);
  },

  getProducts(params) {
    return request(`/products${queryString(params)}`);
  },

  createProduct(product) {
    return request("/products", { method: "POST", body: JSON.stringify(product) });
  },

  updateProduct(productId, product) {
    return request(`/products/${encodeURIComponent(productId)}`, {
      method: "PUT",
      body: JSON.stringify(product),
    });
  },

  deleteProduct(productId) {
    return request(`/products/${encodeURIComponent(productId)}`, { method: "DELETE" });
  },

  getOrders(params) {
    return request(`/orders${queryString(params)}`);
  },

  getOrder(orderId) {
    return request(`/orders/${encodeURIComponent(orderId)}`);
  },

  updateOrderStatus(orderId, orderStatus) {
    return request(`/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ orderStatus }),
    });
  },
};
