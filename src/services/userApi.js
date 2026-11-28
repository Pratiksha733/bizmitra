// src/services/userApi.js

const API_ORIGIN = (import.meta.env.VITE_API_BASE_URL || "http://localhost:5000")
  .trim()
  .replace(/\/+$/, "");
const API_BASE = `${API_ORIGIN}/api/user`;

const getAuthHeaders = () => {
  const token = localStorage.getItem("bizmitra_customer_jwt");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  return headers;
};

export const userApi = {
  /** Register a new customer */
  async register({ name, email, password }) {
    const res = await fetch(`${API_BASE}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ name, email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Registration failed.");
    return data;
  },

  /** Log in an existing customer */
  async login({ email, password }) {
    const res = await fetch(`${API_BASE}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Login failed.");
    return data;
  },

  /** Log out — clears server cookie */
  async logout() {
    try {
      await fetch(`${API_BASE}/logout`, {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
      });
    } catch {
      // Ignore network errors on logout — still clear local state
    }
  },

  /** Fetch authenticated customer profile */
  async getProfile() {
    const res = await fetch(`${API_BASE}/me`, {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Could not fetch profile.");
    return data;
  },

  /** Update customer profile (name, phone, address) */
  async updateProfile({ name, phone, address }) {
    const res = await fetch(`${API_BASE}/profile`, {
      method: "PUT",
      headers: getAuthHeaders(),
      credentials: "include",
      body: JSON.stringify({ name, phone, address }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to update profile.");
    return data;
  },

  /** Fetch saved delivery addresses for the authenticated customer */
  async getAddresses() {
    const res = await fetch(`${API_BASE}/addresses`, {
      method: "GET",
      headers: getAuthHeaders(),
      credentials: "include",
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch delivery addresses.");
    return data;
  },

  /** Save a delivery address on the authenticated customer's account */
  async saveAddress(address) {
    const res = await fetch(`${API_BASE}/addresses`, {
      method: "POST",
      headers: getAuthHeaders(),
      credentials: "include",
      body: JSON.stringify(address),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to save delivery address.");
    return data;
  },

  /** Change customer password */
  async changePassword({ currentPassword, newPassword }) {
    const res = await fetch(`${API_BASE}/change-password`, {
      method: "PUT",
      headers: getAuthHeaders(),
      credentials: "include",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to change password.");
    return data;
  },
};
