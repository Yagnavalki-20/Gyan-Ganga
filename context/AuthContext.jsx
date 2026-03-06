import React, { createContext, useState, useContext, useEffect, useRef, useCallback } from "react";
import { API_BASE } from "../utils/config";

// Create context
export const AuthContext = createContext();

const INACTIVITY_TIMEOUT = 30 * 60 * 1000; // 30 minutes

// Provider
export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(() => {
    const saved = localStorage.getItem("auth");
    return saved ? JSON.parse(saved) : { user: null, token: null };
  });

  const isAuthenticated = !!auth.token;
  const timerRef = useRef(null);

  useEffect(() => {
    const saved = localStorage.getItem("auth");
    if (saved) {
      setAuth(JSON.parse(saved));
    }
  }, []);

  const logout = useCallback(() => {
    setAuth({ user: null, token: null });
    localStorage.removeItem("auth");
    if (timerRef.current) clearTimeout(timerRef.current);
    window.location.href = "/";
  }, []);

  // Reset the inactivity timer on any user activity
  const resetTimer = useCallback(() => {
    if (!isAuthenticated) return;
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      logout();
    }, INACTIVITY_TIMEOUT);
  }, [isAuthenticated, logout]);

  useEffect(() => {
    if (!isAuthenticated) {
      if (timerRef.current) clearTimeout(timerRef.current);
      return;
    }
    const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer(); // start timer immediately on login
    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer));
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [isAuthenticated, resetTimer]);

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_BASE}/api/token/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) throw new Error("Invalid credentials");

      const data = await response.json();

      const userResponse = await fetch(`${API_BASE}/api/user/me/`, {
        headers: {
          Authorization: `Bearer ${data.access}`,
        },
      });

      const user = userResponse.ok ? await userResponse.json() : null;

      const userData = {
        user,
        token: data.access,
      };
      console.log("User data:", userData);
      setAuth(userData);
      localStorage.setItem("auth", JSON.stringify(userData));
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ auth, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
