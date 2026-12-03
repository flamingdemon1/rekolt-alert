"use client";

import { UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useShopSession } from "../context/ShopSessionContext";
import type { Language } from "../types";

const copy = {
  en: {
    guest: "Guest",
    signIn: "Sign in",
    register: "Create account",
    signOut: "Sign out",
    error: "Could not sign out. Try again.",
  },
  mfe: {
    guest: "Viziter",
    signIn: "Konekte",
    register: "Kre enn kont",
    signOut: "Dekonekte",
    error: "Pa finn kapav dekonekte. Reesey ankor.",
  },
} satisfies Record<Language, Record<string, string>>;

export function HeaderAccountMenu({
  language,
  activePath,
}: {
  language: Language;
  activePath: string;
}) {
  const { username, signOut } = useShopSession();
  const router = useRouter();
  const disclosure = useRef<HTMLDetailsElement>(null);
  const trigger = useRef<HTMLElement>(null);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  const labels = copy[language];
  const name = username ?? labels.guest;

  useEffect(() => {
    function closeOnOutsidePress(event: PointerEvent) {
      const menu = disclosure.current;
      if (menu?.open && event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }

    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, []);

  function close() {
    if (disclosure.current) disclosure.current.open = false;
  }

  async function logout() {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      await signOut();
      close();
      trigger.current?.focus();
      if (activePath === "/magazin") router.replace("/magazin/login");
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <details
      className="header-account"
      ref={disclosure}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) close();
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape" && event.currentTarget.open) {
          event.preventDefault();
          close();
          trigger.current?.focus();
        }
      }}
    >
      <summary className="header-account-trigger" ref={trigger} aria-label={name}>
        <UserRound size={18} aria-hidden="true" />
        <span>{name}</span>
      </summary>
      <div className="header-account-panel">
        <strong>{name}</strong>
        {username ? (
          <>
            <button type="button" onClick={logout} aria-disabled={pending}>
              {labels.signOut}
            </button>
            {failed && <p role="alert">{labels.error}</p>}
          </>
        ) : (
          <>
            <Link href="/magazin/login" onClick={close}>
              {labels.signIn}
            </Link>
            <Link href="/magazin/register" onClick={close}>
              {labels.register}
            </Link>
          </>
        )}
      </div>
    </details>
  );
}