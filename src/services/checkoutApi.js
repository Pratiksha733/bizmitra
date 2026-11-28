import { API_ROOT } from "./config";

const API_BASE = `${API_ROOT}/api/checkout`;

const getAuthHeaders = () => {
  const token = localStorage.getItem("bizmitra_customer_jwt");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
};

const request = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: getAuthHeaders(),
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.message || "Checkout request failed.");
    error.code = data.code;
    error.unavailableItems = data.unavailableItems || [];
    throw error;
  }
  return data;
};

export const checkoutApi = {
  async getSummary() {
    const data = await request("/summary", {
      method: "GET",
    });
    return data.summary;
  },
  async placeOrder({ idempotencyKey, addressId, deliveryAddress, instructions }) {
    const data = await request("/place-order", {
      method: "POST",
      body: JSON.stringify({ idempotencyKey, addressId, deliveryAddress, instructions }),
    });
    return data;
  },
  async getConfirmation(orderNumber) {
    const data = await request(`/confirmation/${encodeURIComponent(orderNumber)}`, {
      method: "GET",
    });
    return data.order;
  },
};
