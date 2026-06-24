import { createContext, useContext, useState, useCallback } from "react";
import { login as dbLogin } from "../data/db";

const AuthContext = createContext(null);

const SESSION_KEY = "pulse_crm_session_v1";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const login = useCallback((phone, password) => {
    const found = dbLogin(phone, password);
    if (found) {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(found));
      setUser(found);
      return found;
    }
    return null;
  }, []);

  const logout = useCallback(() => {
    sessionStorage.removeItem(SESSION_KEY);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
