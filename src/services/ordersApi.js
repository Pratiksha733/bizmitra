import { API_ROOT } from "./config";

const API_BASE = `${API_ROOT}/api/checkout/orders`;

const request = async (path = "") => {
  const token = localStorage.getItem("bizmitra_customer_jwt");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    method: "GET",
    headers,
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Unable to load orders.");
  return data;
};

export const ordersApi = {
  async getOrders() {
    const data = await request();
    return data.orders;
  },
  async getOrder(orderId) {
    const data = await request(`/${encodeURIComponent(orderId)}`);
    return data.order;
  },
};
