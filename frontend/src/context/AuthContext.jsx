import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("estatepro_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem("estatepro_access_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await api.get("/auth/me/");
      setUser(res.data);
      localStorage.setItem("estatepro_user", JSON.stringify(res.data));
    } catch {
      localStorage.removeItem("estatepro_access_token");
      localStorage.removeItem("estatepro_refresh_token");
      localStorage.removeItem("estatepro_user");
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const saveSession = (data) => {
    localStorage.setItem("estatepro_access_token", data.access);
    localStorage.setItem("estatepro_refresh_token", data.refresh);
    localStorage.setItem("estatepro_user", JSON.stringify(data.user));
    setUser(data.user);
  };

  const login = async (email, password, expectedRole = "") => {
    const payload = { email, password };
    if (expectedRole) payload.expected_role = expectedRole;
    const res = await api.post("/auth/login/", payload);
    saveSession(res.data);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post("/auth/register/", payload);
    saveSession(res.data);
    return res.data.user;
  };

  const logout = async () => {
    const refresh = localStorage.getItem("estatepro_refresh_token");
    try {
      if (refresh) {
        await api.post("/auth/logout/", { refresh });
      }
    } catch {
      // Ignore logout network error and clear local session
    } finally {
      localStorage.removeItem("estatepro_access_token");
      localStorage.removeItem("estatepro_refresh_token");
      localStorage.removeItem("estatepro_user");
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refreshMe }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
