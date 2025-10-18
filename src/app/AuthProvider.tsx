import { useState, useEffect, type ReactNode } from "react";
import * as authService from "../services/auth";
import type { AuthUser } from "../types/user";
import { AuthContext } from "../contexts/AuthContext";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      authService.fetchMe()
        .then(setUser)
        .catch(() => {
          setUser(null);
          localStorage.removeItem("token"); 
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const authUser = await authService.login(email, password);
    localStorage.setItem("token", authUser.token); // เก็บ token
    setUser(authUser);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
