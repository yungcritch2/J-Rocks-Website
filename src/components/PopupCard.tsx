"use client";

import { useState } from "react";
import Link from "next/link";

export type PopupContent = {
  kind: "signup" | "announcement";
  eyebrow: string;
  title: string;
  body: string;
  button_label: string;
  button_href: string;
  success_message: string;
};

const buttonClass =
  "w-full px-8 py-3.5 bg-charcoal text-white text-sm font-light tracking-wider uppercase hover:bg-gold transition-colors duration-300 rounded-sm disabled:opacity-60 text-center block";

// How a pop-up looks. The live site and the preview in the admin both draw
// this, so what the owner sees while editing is what visitors get.
export default function PopupCard({
  popup,
  onClose,
  onSignup,
  closeRef,
}: {
  popup: PopupContent;
  onClose?: () => void;
  // Returns an error message, or null when the email was saved. Absent in the preview.
  onSignup?: (email: string, company: string) => Promise<string | null>;
  closeRef?: React.Ref<HTMLButtonElement>;
}) {
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const external = popup.button_href.startsWith("https://");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!onSignup || busy) return;
    setBusy(true);
    setError(null);
    const problem = await onSignup(email, company);
    setBusy(false);
    if (problem) setError(problem);
    else setDone(true);
  }

  return (
    <div className="relative w-full max-w-md bg-white rounded-sm shadow-2xl border border-gray-100 overflow-hidden">
      <div className="h-[3px] bg-gradient-to-r from-gold via-gold-light to-gold" />
      <button
        ref={closeRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center text-gray-400 hover:text-charcoal transition-colors"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
      <div className="px-8 pt-10 pb-9 sm:px-10 text-center">
        {popup.eyebrow && (
          <span className="text-xs font-light tracking-[0.35em] uppercase text-gold mb-3 block">
            {popup.eyebrow}
          </span>
        )}
        <h2 id="popup-title" className="font-heading text-3xl font-semibold text-charcoal leading-tight mb-3">
          {popup.title || "Your headline"}
        </h2>
        {popup.body && (
          <p className="text-sm font-light text-gray-warm leading-relaxed whitespace-pre-line mb-6">
            {popup.body}
          </p>
        )}

        {popup.kind === "signup" &&
          (done ? (
            <p role="status" className="text-sm text-charcoal bg-cream rounded-sm px-4 py-4">
              {popup.success_message || "Thank you. You're on the list."}
            </p>
          ) : (
            <form onSubmit={submit} className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                aria-label="Email address"
                autoComplete="email"
                className="w-full px-4 py-3 bg-white border border-gray-200 rounded-sm text-sm font-light text-charcoal placeholder:text-gray-400 focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold/20 text-center"
              />
              {/* Hidden from people; bots fill it in and are ignored. */}
              <input
                type="text"
                name="company"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />
              <button type="submit" disabled={busy} className={buttonClass}>
                {busy ? "One moment..." : popup.button_label || "Sign up"}
              </button>
              {error && <p role="alert" className="text-sm text-red-800">{error}</p>}
              <p className="text-[11px] font-light text-gray-400">
                We only use your email to contact you about J Rock&apos;s.{" "}
                <Link href="/privacy" className="underline underline-offset-2">Privacy</Link>
              </p>
            </form>
          ))}

        {popup.kind === "announcement" && popup.button_label && popup.button_href && (
          <a
            href={popup.button_href}
            onClick={onClose}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={buttonClass}
          >
            {popup.button_label}
          </a>
        )}
      </div>
    </div>
  );
}
