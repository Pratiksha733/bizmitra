// src/services/config.js
const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();
const rawBaseUrl = configuredBaseUrl || (import.meta.env.DEV ? "http://localhost:5000" : "");

// Strip trailing slashes so paths never contain "//api".
export const API_ROOT = rawBaseUrl.trim().replace(/\/+$/, "");
