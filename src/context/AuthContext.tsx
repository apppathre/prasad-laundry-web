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
import { api } from "@/lib/api";
import {
  clearAuth,
  getAuthToken,
  getStoredUserJson,
  persistAuth,
  persistUserOnly,
} from "@/lib/authStorage";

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
  login: (email: string, password: string, remember?: boolean) => Promise<AuthUser>;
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
      const raw = getStoredUserJson();
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(
    typeof window !== "undefined" && !!getAuthToken(),
  );

  const persistUser = useCallback((next: AuthUser | null) => {
    setUser(next);
    if (next) persistUserOnly(JSON.stringify(next));
    else clearAuth();
  }, []);

  const refreshMe = useCallback(async () => {
    const token = getAuthToken();
    if (!token) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get("/auth/me");
      persistUser(data);
      return data as AuthUser;
    } catch {
      clearAuth();
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, [persistUser]);

  useEffect(() => {
    if (getAuthToken()) refreshMe();
    else setLoading(false);
  }, [refreshMe]);

  const login = useCallback(
    async (email: string, password: string, remember = true) => {
      const { data } = await api.post("/auth/login", { email, password, remember });
      persistAuth(data.token, JSON.stringify(data.user), remember);
      setUser(data.user as AuthUser);
      return data.user as AuthUser;
    },
    [],
  );

  const register = useCallback(async (payload: Record<string, unknown>) => {
    const { data } = await api.post("/auth/register", payload);
    persistAuth(data.token, JSON.stringify(data.user), true);
    setUser(data.user as AuthUser);
    return data.user as AuthUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      /* ignore */
    }
    clearAuth();
    setUser(null);
  }, []);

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
      isAuthenticated: !!user && typeof window !== "undefined" && !!getAuthToken(),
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
