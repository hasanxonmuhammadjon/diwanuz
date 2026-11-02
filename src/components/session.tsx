"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearSocial } from "@/components/social/state";

export interface SessionUser {
  id: string;
  username: string;
  name: string;
  bio: string;
  country: string | null;
  createdAt: string;
}

interface Session {
  user: SessionUser | null;
  ready: boolean;
  setUser: (u: SessionUser | null) => void;
  logout: () => Promise<void>;
}

const Ctx = createContext<Session>({ user: null, ready: false, setUser: () => {}, logout: async () => {} });

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let live = true;
    fetch("/api/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d) => live && setUserState(d.user))
      .catch(() => {})
      .finally(() => live && setReady(true));
    return () => {
      live = false;
    };
  }, []);

  const setUser = useCallback((u: SessionUser | null) => {
    clearSocial(); // Follows and likes belong to the account, so refetch them.
    setUserState(u);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }, [setUser]);

  const value = useMemo(() => ({ user, ready, setUser, logout }), [user, ready, setUser, logout]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useSession = () => useContext(Ctx);

/** Sends a signed-out visitor to the login page, returning here afterwards. */
export function goToLogin() {
  window.location.href = `/kirish?next=${encodeURIComponent(window.location.pathname + window.location.search)}`;
}
