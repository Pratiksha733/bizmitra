// src/context/AdminContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { adminApi } from "../services/adminApi";

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [token, setToken] = useState(() => {
    try { return localStorage.getItem("bizmitra_admin_jwt"); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  const [setupRequired, setSetupRequired] = useState(false);
  const [backendStatus, setBackendStatus] = useState({ online: false, checking: true });

  const checkAdminAuth = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Check backend health — always catches, never throws
      let health = { status: "offline" };
      try { health = await adminApi.checkHealth(); } catch {}

      if (health && health.status === "ok") {
        setBackendStatus({ online: true, checking: false, info: health });
        // 2. Check setup status — always catches
        try {
          const statusRes = await adminApi.checkSetupStatus();
          setSetupRequired(!!statusRes.setupRequired);
        } catch {
          setSetupRequired(false);
        }
      } else {
        setBackendStatus({ online: false, checking: false });
      }

      // 3. Verify stored JWT — always catches
      let savedToken = null;
      try { savedToken = localStorage.getItem("bizmitra_admin_jwt"); } catch {}

      if (savedToken) {
        try {
          const profileRes = await adminApi.getProfile();
          if (profileRes && profileRes.success && profileRes.admin) {
            setAdmin(profileRes.admin);
          } else {
            try { localStorage.removeItem("bizmitra_admin_jwt"); } catch {}
            setAdmin(null);
            setToken(null);
          }
        } catch {
          try { localStorage.removeItem("bizmitra_admin_jwt"); } catch {}
          setAdmin(null);
          setToken(null);
        }
      } else {
        setAdmin(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAdminAuth();
  }, [checkAdminAuth]);

  const login = async (email, password) => {
    const data = await adminApi.loginAdmin({ email, password });
    if (data.success && data.admin) {
      setAdmin(data.admin);
      if (data.token) {
        setToken(data.token);
        try { localStorage.setItem("bizmitra_admin_jwt", data.token); } catch {}
      }
      return data;
    }
    throw new Error(data.message || "Login failed");
  };

  const setup = async ({ name, email, password, setupSecret }) => {
    const data = await adminApi.setupAdmin({ name, email, password, setupSecret });
    if (data.success && data.admin) {
      setAdmin(data.admin);
      setSetupRequired(false);
      if (data.token) {
        setToken(data.token);
        try { localStorage.setItem("bizmitra_admin_jwt", data.token); } catch {}
      }
      return data;
    }
    throw new Error(data.message || "Setup failed");
  };

  const logout = async () => {
    try {
      await adminApi.logoutAdmin();
    } finally {
      try { localStorage.removeItem("bizmitra_admin_jwt"); } catch {}
      setAdmin(null);
      setToken(null);
    }
  };

  return (
    <AdminContext.Provider
      value={{
        admin,
        token,
        isAuthenticated: !!admin,
        loading,
        setupRequired,
        backendStatus,
        login,
        setup,
        logout,
        refreshAuth: checkAdminAuth,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return context;
};
