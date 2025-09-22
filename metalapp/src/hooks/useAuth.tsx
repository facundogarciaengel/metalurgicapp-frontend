import { createContext, useContext, useEffect, useState } from "react";
import { login as apiLogin, me as apiMe, logout as apiLogout, type Usuario } from "../api/auth";

type AuthState = { user: Usuario | null; loading: boolean; error?: string };
type AuthCtx = AuthState & {
  login: (dni: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    apiMe()
      .then((u) => setState({ user: u, loading: false }))
      .catch(() => setState({ user: null, loading: false }));
  }, []);

  const login = async (dni: string, password: string) => {
    setState((s) => ({ ...s, loading: true, error: undefined }));
    await apiLogin(dni, password);
    const u = await apiMe();
    setState({ user: u, loading: false });
  };

  const logout = async () => {
    await apiLogout();
    setState({ user: null, loading: false });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
