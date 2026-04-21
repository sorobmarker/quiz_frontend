import { createContext, useContext, useEffect, useState } from "react";

import api from "../services/api.js";
import { decodeToken, getDashboardRoute } from "../utils/auth.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const storedUser = localStorage.getItem("quiz_user");
    return storedUser ? JSON.parse(storedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem("quiz_token"));
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState(() => decodeToken(localStorage.getItem("quiz_token"))?.role || null);

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setRole(null);
        setLoading(false);
        return;
      }

      try {
        const { data } = await api.get("/auth/me");
        setUser(data.user);
        setRole(data.user.role);
        localStorage.setItem("quiz_user", JSON.stringify(data.user));
      } catch {
        localStorage.removeItem("quiz_token");
        localStorage.removeItem("quiz_user");
        setToken(null);
        setRole(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const persistSession = (payload) => {
    const decoded = decodeToken(payload.token);
    localStorage.setItem("quiz_token", payload.token);
    localStorage.setItem("quiz_user", JSON.stringify(payload.user));
    setToken(payload.token);
    setRole(decoded?.role || payload.user.role || null);
    setUser(payload.user);
  };

  const login = async (formData) => {
    const { data } = await api.post("/auth/login", formData);
    persistSession(data);
    return data;
  };

  const register = async (formData) => {
    const { data } = await api.post("/auth/register", formData);
    persistSession(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("quiz_token");
    localStorage.removeItem("quiz_user");
    localStorage.removeItem("quiz_progress");
    localStorage.removeItem("quiz_result");
    setToken(null);
    setRole(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        role,
        loading,
        login,
        register,
        logout,
        setUser,
        dashboardRoute: getDashboardRoute(role || user?.role)
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
