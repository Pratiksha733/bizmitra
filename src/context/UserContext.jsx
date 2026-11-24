// src/context/UserContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { userApi } from "../services/userApi";

const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    try { return localStorage.getItem("bizmitra_customer_jwt"); } catch { return null; }
  });
  const [loading, setLoading] = useState(true); // true during initial session check

  /** Persist token to localStorage */
  const saveToken = (t) => {
    setToken(t);
    try {
      if (t) localStorage.setItem("bizmitra_customer_jwt", t);
      else localStorage.removeItem("bizmitra_customer_jwt");
    } catch {}
  };

  /** On mount: verify stored JWT with the backend */
  const checkAuth = useCallback(async () => {
    setLoading(true);
    let stored = null;
    try { stored = localStorage.getItem("bizmitra_customer_jwt"); } catch {}

    if (!stored) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const data = await userApi.getProfile();
      if (data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
        saveToken(null);
      }
    } catch {
      // Token invalid or backend unreachable — treat as logged out
      setUser(null);
      saveToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  /** Register a new customer and set session */
  const register = async ({ name, email, password }) => {
    const data = await userApi.register({ name, email, password });
    if (data.success && data.user) {
      setUser(data.user);
      saveToken(data.token || null);
      return data;
    }
    throw new Error(data.message || "Registration failed.");
  };

  /** Log in an existing customer */
  const login = async ({ email, password }) => {
    const data = await userApi.login({ email, password });
    if (data.success && data.user) {
      setUser(data.user);
      saveToken(data.token || null);
      return data;
    }
    throw new Error(data.message || "Login failed.");
  };

  /** Log out the current customer */
  const logout = async () => {
    await userApi.logout();
    setUser(null);
    saveToken(null);
  };

  /** Update customer profile */
  const updateProfile = async ({ name, phone, address }) => {
    const data = await userApi.updateProfile({ name, phone, address });
    if (data.success && data.user) {
      setUser(data.user);
      return data;
    }
    throw new Error(data.message || "Failed to update profile.");
  };

  /** Change customer password */
  const changePassword = async ({ currentPassword, newPassword }) => {
    const data = await userApi.changePassword({ currentPassword, newPassword });
    if (data.success && data.token) saveToken(data.token);
    return data;
  };

  return (
    <UserContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user,
        loading,
        register,
        login,
        logout,
        updateProfile,
        changePassword,
        refreshAuth: checkAuth,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within a UserProvider");
  return ctx;
};
