"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

type ShopSession = {
  username: string | null;
  setUsername: (username: string) => void;
  signOut: () => Promise<void>;
};

const ShopSessionContext = createContext<ShopSession | null>(null);

export function ShopSessionProvider({ children }: { children: ReactNode }) {
  const [username, setCurrentUsername] = useState<string | null>(null);
  const sessionRead = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    sessionRead.current = controller;

    async function restoreSession() {
      try {
        const response = await fetch("/api/shop-auth/session", {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) return;

        const { user } = (await response.json()) as {
          user: { username: string } | null;
        };
        if (!controller.signal.aborted) {
          setCurrentUsername(user?.username ?? null);
        }
      } catch {
        // The public pages and their sign-in links remain usable.
      }
    }

    void restoreSession();
    return () => controller.abort();
  }, []);

  function setUsername(name: string) {
    sessionRead.current?.abort();
    setCurrentUsername(name);
  }

  async function signOut() {
    const response = await fetch("/api/shop-auth/logout", { method: "POST" });
    if (!response.ok) throw new Error("Shop sign-out failed");
    sessionRead.current?.abort();
    setCurrentUsername(null);
  }

  return (
    <ShopSessionContext.Provider value={{ username, setUsername, signOut }}>
      {children}
    </ShopSessionContext.Provider>
  );
}

export function useShopSession() {
  const session = useContext(ShopSessionContext);
  if (!session) throw new Error("ShopSessionProvider is missing");
  return session;
}