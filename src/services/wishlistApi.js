import { API_ROOT } from "./config";

const API_BASE = `${API_ROOT}/api/wishlist`;

const request = async (path = "", options = {}) => {
  const token = localStorage.getItem("bizmitra_customer_jwt");
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Wishlist request failed.");
  return data.wishlist;
};

export const wishlistApi = {
  getWishlist() {
    return request();
  },
  addItem(productId) {
    return request("/items", {
      method: "POST",
      body: JSON.stringify({ productId }),
    });
  },
  removeItem(productId) {
    return request(`/items/${encodeURIComponent(productId)}`, {
      method: "DELETE",
    });
  },
};
