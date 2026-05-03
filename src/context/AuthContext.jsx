import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as auth from "@/services/authService";
import { seedIfNeeded } from "@/services/seed";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedIfNeeded();
    setUser(auth.currentUser());
    setReady(true);
  }, []);

  const refresh = useCallback(() => setUser(auth.currentUser()), []);

  const login = useCallback((data) => {
    const u = auth.login(data);
    setUser(u);
    return u;
  }, []);

  const register = useCallback((data) => {
    const u = auth.register(data);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    auth.logout();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, login, register, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
