import { createContext, useContext, useEffect, useState, useCallback } from "react";
import * as apiClient from "../api/client.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("angaza_token");
    if (!token) return setReady(true);
    apiClient
      .me()
      .then(({ user }) => setUser(user))
      .catch(() => localStorage.removeItem("angaza_token"))
      .finally(() => setReady(true));
  }, []);

  const applySession = ({ token, user }) => {
    localStorage.setItem("angaza_token", token);
    setUser(user);
  };

  const doSignup = useCallback(async (payload) => applySession(await apiClient.signup(payload)), []);
  const doLogin = useCallback(async (payload) => applySession(await apiClient.login(payload)), []);
  const doSocial = useCallback(async (payload) => applySession(await apiClient.socialLogin(payload)), []);
  const signOut = useCallback(() => {
    localStorage.removeItem("angaza_token");
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, ready, doSignup, doLogin, doSocial, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
