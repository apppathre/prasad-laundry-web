"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, TOKEN_KEY, USER_KEY } from "@/lib/api";

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  phone_verified_at?: string | null;
  client_profile?: { client_type?: string };
  clientProfile?: { client_type?: string };
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  isAuthenticated: boolean;
  clientType: string;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (payload: Record<string, unknown>) => Promise<AuthUser>;
  logout: () => Promise<void>;
  refreshMe: () => Promise<AuthUser | null>;
  verifyPhone: (phone: string, otp: string) => Promise<unknown>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(
    typeof window !== "undefined" && !!localStorage.getItem(TOKEN_KEY),
  );

  const persistUser = useCallback((next: AuthUser | null) => {
    setUser(next);
    if (next) localStorage.setItem(USER_KEY, JSON.stringify(next));
    else localStorage.removeItem(USER_KEY);
  }, []);

  const refreshMe = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get("/auth/me");
      persistUser(data);
      return data as AuthUser;
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      persistUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [persistUser]);

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) refreshMe();
    else setLoading(false);
  }, [refreshMe]);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data } = await api.post("/auth/login", { email, password });
      localStorage.setItem(TOKEN_KEY, data.token);
      persistUser(data.user);
      return data.user as AuthUser;
    },
    [persistUser],
  );

  const register = useCallback(
    async (payload: Record<string, unknown>) => {
      const { data } = await api.post("/auth/register", payload);
      localStorage.setItem(TOKEN_KEY, data.token);
      persistUser(data.user);
      return data.user as AuthUser;
    },
    [persistUser],
  );

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      /* ignore */
    }
    localStorage.removeItem(TOKEN_KEY);
    persistUser(null);
  }, [persistUser]);

  const verifyPhone = useCallback(
    async (phone: string, otp: string) => {
      const { data } = await api.post("/auth/verify-phone", { phone, otp });
      if (data.user) persistUser(data.user);
      return data;
    },
    [persistUser],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user && typeof window !== "undefined" && !!localStorage.getItem(TOKEN_KEY),
      clientType:
        user?.client_profile?.client_type || user?.clientProfile?.client_type || "retail",
      login,
      register,
      logout,
      refreshMe,
      verifyPhone,
    }),
    [user, loading, login, register, logout, refreshMe, verifyPhone],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
