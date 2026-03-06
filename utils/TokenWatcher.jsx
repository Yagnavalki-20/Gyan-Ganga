import { useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { API_BASE } from "./config";

export default function TokenWatcher() {
  const { auth, logout } = useAuth();

  useEffect(() => {
    if (!auth?.token) return;

    const checkAuth = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/user/me/`, {
          headers: {
            Authorization: `Bearer ${auth.token}`,
          },
        });
        if (res.status === 401 || res.status === 403) {
          logout();
        }
      } catch {
        logout();
      }
    };

    checkAuth();
  }, [auth, logout]);

  return null;
}
