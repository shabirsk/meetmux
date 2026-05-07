import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authService } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => localStorage.getItem("meetmux_token"));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem("meetmux_user");
    if (!stored) return null;

    try {
      return JSON.parse(stored);
    } catch (error) {
      // Recover from invalid/stale local storage data instead of crashing app bootstrap.
      localStorage.removeItem("meetmux_user");
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(token));

  useEffect(() => {
    const loadUser = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const profile = await authService.me();
        setUser(profile);
        localStorage.setItem("meetmux_user", JSON.stringify(profile));
      } catch (err) {
        localStorage.removeItem("meetmux_token");
        localStorage.removeItem("meetmux_user");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [token]);

  const authenticate = ({ token: nextToken, user: nextUser }) => {
    localStorage.setItem("meetmux_token", nextToken);
    if (nextUser) localStorage.setItem("meetmux_user", JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser || null);
  };

  const logout = () => {
    localStorage.removeItem("meetmux_token");
    localStorage.removeItem("meetmux_user");
    setToken(null);
    setUser(null);
  };

  const value = useMemo(
    () => ({ token, user, loading, authenticate, setUser, logout }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
