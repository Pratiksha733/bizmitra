import { API_ROOT } from "./config";

const API_BASE = `${API_ROOT}/api/cart`;

const request = async (path = "", options = {}) => {
  const token = localStorage.getItem("bizmitra_customer_jwt");
  const headers = { "Content-Type": "application/json", ...options.headers };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Cart request failed.");
  return data.cart;
};

export const cartApi = {
  getCart() {
    return request();
  },
  addItem(productId, quantity = 1) {
    return request("/items", {
      method: "POST",
      body: JSON.stringify({ productId, quantity }),
    });
  },
  mergeGuestItems(items) {
    return request("/merge", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  },
  setQuantity(productId, quantity) {
    return request(`/items/${productId}`, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
  },
  removeItem(productId) {
    return request(`/items/${productId}`, { method: "DELETE" });
  },
  clearCart() {
    return request("", { method: "DELETE" });
  },
};
