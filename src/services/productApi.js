// src/services/productApi.js
import { API_ROOT } from "./config";

const API_BASE = `${API_ROOT}/api/products`;

export const productApi = {
  /**
   * Fetch all products with optional filters, search query, and sorting
   * @param {Object} params - { search, category, filter, maxPrice, inStock, onlySale, sort, limit }
   */
  async getProducts(params = {}) {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== "") {
        queryParams.append(key, val);
      }
    });

    const queryString = queryParams.toString();
    const url = queryString ? `${API_BASE}?${queryString}` : API_BASE;

    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch products.");
    return data;
  },

  /**
   * Fetch a single product by numeric id or MongoDB _id
   * @param {string|number} id
   */
  async getProductById(id) {
    const res = await fetch(`${API_BASE}/${id}`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch product details.");
    return data;
  },

  /**
   * Fetch category list with live item counts
   */
  async getCategories() {
    const res = await fetch(`${API_BASE}/categories`);
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || "Failed to fetch categories.");
    return data;
  },
};
