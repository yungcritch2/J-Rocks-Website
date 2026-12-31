"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import type { PublicPopup } from "@/db/queries/popups";
import PopupCard from "@/components/PopupCard";

// Remembers that a visitor closed a pop-up. localStorage can be blocked
// (private mode), so a copy in memory keeps it closed for this visit either way.
const closedThisVisit = new Set<number>();
const FOREVER = 3650;

function seenRecently(p: PublicPopup): boolean {
  if (closedThisVisit.has(p.id)) return true;
  try {
    const until = Number(localStorage.getItem(`jr_popup_${p.id}`) ?? 0);
    return until > Date.now();
  } catch {
    return false;
  }
}

function remember(p: PublicPopup, days: number) {
  closedThisVisit.add(p.id);
  if (days <= 0) return;
  try {
    localStorage.setItem(`jr_popup_${p.id}`, String(Date.now() + days * 86400_000));
  } catch {
    /* storage blocked: the in-memory note above still applies */
  }
}

// Pages where a pop-up would get in the way of something the visitor is doing.
function quietPage(path: string): boolean {
  return (
    path.startsWith("/admin") ||
    path.startsWith("/account") ||
    path.startsWith("/contact") ||
    path.startsWith("/privacy")
  );
}

export default function SitePopup() {
  const path = usePathname();
  const [popup, setPopup] = useState<PublicPopup | null>(null);
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (quietPage(path) || open) return;
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    fetch("/api/popup")
      .then((r) => (r.ok ? r.json() : { popups: [] }))
      .then((data: { popups: PublicPopup[] }) => {
        if (cancelled) return;
        const match = data.popups.find(
          (p) => (p.pages === "all" || path === "/") && !seenRecently(p),
        );
        if (!match) return;
        timer = setTimeout(() => {
          setPopup(match);
          setOpen(true);
        }, match.delay_seconds * 1000);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // `open` is left out on purpose: closing a pop-up must not fetch the next one at once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);

  const close = useCallback(() => {
    if (popup) remember(popup, popup.frequency_days);
    setOpen(false);
  }, [popup]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  async function signup(email: string, company: string): Promise<string | null> {
    if (!popup) return "Please try again.";
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, company, popupId: popup.id }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        return data.error || "That didn't go through. Please try again.";
      }
      remember(popup, FOREVER);
      return null;
    } catch {
      return "That didn't go through. Please check your connection and try again.";
    }
  }

  return (
    <AnimatePresence>
      {open && popup && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-4 sm:p-6 bg-charcoal/50 backdrop-blur-[2px]"
          onClick={(e) => e.target === e.currentTarget && close()}
          role="dialog"
          aria-modal="true"
          aria-labelledby="popup-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.3 }}
            className="w-full max-w-md"
          >
            <PopupCard popup={popup} onClose={close} onSignup={signup} closeRef={closeRef} />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
