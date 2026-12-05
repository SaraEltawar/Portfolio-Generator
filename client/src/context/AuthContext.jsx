import { createContext, useContext, useEffect, useState } from "react";
import { getMe, login, logout, register } from "../services/api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  // Restore the session cookie on first load; a signed-out visitor just gets null.
  useEffect(() => {
    getMe()
      .then(({ user: current }) => setUser(current))
      .catch(() => {});
  }, []);

  async function signIn(email, password) {
    const { user: current } = await login(email, password);
    setUser(current);
    return current;
  }

  async function signUp(email, password) {
    const { user: current } = await register(email, password);
    setUser(current);
    return current;
  }

  async function signOut() {
    await logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, signIn, signOut, signUp }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
