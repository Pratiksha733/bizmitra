// src/services/config.js
const rawBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

// Strip any trailing slash so paths never contain "//api"
export const API_ROOT = rawBaseUrl.trim().replace(/\/+$/, "");
