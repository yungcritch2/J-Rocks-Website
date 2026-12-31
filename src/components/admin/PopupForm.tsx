"use client";

import { useState } from "react";
import PopupCard, { type PopupContent } from "@/components/PopupCard";
import { ActionForm } from "@/components/ui/forms";
import { inputClass, labelClass } from "@/components/ui/styles";
import type { ActionState } from "@/lib/validate";

export type PopupFormValues = PopupContent & {
  name: string;
  enabled: boolean;
  pages: "all" | "home";
  delay_seconds: number;
  frequency_days: number;
};

export const blankPopup: PopupFormValues = {
  name: "",
  kind: "signup",
  enabled: false,
  eyebrow: "Join the list",
  title: "Be first to see new pieces",
  body: "Leave your email and we'll let you know when new custom work is revealed.",
  button_label: "Sign up",
  button_href: "",
  success_message: "Thank you. You're on the list.",
  pages: "all",
  delay_seconds: 5,
  frequency_days: 7,
};

export default function PopupForm({
  action,
  initial,
  submitLabel,
}: {
  action: (prev: ActionState, fd: FormData) => Promise<ActionState>;
  initial: PopupFormValues;
  submitLabel: string;
}) {
  const [v, setV] = useState(initial);
  const set = <K extends keyof PopupFormValues>(key: K, value: PopupFormValues[K]) =>
    setV((old) => ({ ...old, [key]: value }));
  const text = (key: "name" | "eyebrow" | "title" | "body" | "button_label" | "button_href" | "success_message") => ({
    id: key,
    name: key,
    value: v[key],
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(key, e.target.value),
    className: inputClass,
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-[1fr_26rem] gap-10 items-start">
      <ActionForm action={action} submitLabel={submitLabel} pendingLabel="Saving...">
        <div>
          <label htmlFor="name" className={labelClass}>Name (only you see this)</label>
          <input {...text("name")} required maxLength={80} placeholder="e.g. Spring sign-up" />
        </div>

        <fieldset>
          <legend className={labelClass}>What it does</legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {(
              [
                ["signup", "Collect emails", "Visitors type their email. It lands in Subscribers."],
                ["announcement", "Announcement", "A message with an optional button to a page."],
              ] as const
            ).map(([value, title, hint]) => (
              <label key={value} className={`block border rounded-sm p-4 cursor-pointer transition-colors ${v.kind === value ? "border-gold bg-cream/50" : "border-gray-200 bg-white hover:border-gray-300"}`}>
                <input type="radio" name="kind" value={value} checked={v.kind === value} onChange={() => set("kind", value)} className="sr-only" />
                <span className="block text-sm text-charcoal">{title}</span>
                <span className="block text-xs font-light text-gray-warm mt-1">{hint}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="eyebrow" className={labelClass}>Small line above the headline (optional)</label>
          <input {...text("eyebrow")} maxLength={60} />
        </div>
        <div>
          <label htmlFor="title" className={labelClass}>Headline</label>
          <input {...text("title")} required maxLength={120} />
        </div>
        <div>
          <label htmlFor="body" className={labelClass}>Message (optional)</label>
          <textarea {...text("body")} rows={3} maxLength={600} className={`${inputClass} resize-y`} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label htmlFor="button_label" className={labelClass}>
              Button text{v.kind === "announcement" ? " (optional)" : ""}
            </label>
            <input {...text("button_label")} maxLength={40} />
          </div>
          {v.kind === "announcement" ? (
            <div>
              <label htmlFor="button_href" className={labelClass}>Button goes to</label>
              <input {...text("button_href")} maxLength={300} placeholder="/contact or https://..." />
            </div>
          ) : (
            <div>
              <label htmlFor="success_message" className={labelClass}>After they sign up, say</label>
              <input {...text("success_message")} maxLength={200} />
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div>
            <label htmlFor="pages" className={labelClass}>Show on</label>
            <select id="pages" name="pages" value={v.pages} onChange={(e) => set("pages", e.target.value as "all" | "home")} className={inputClass}>
              <option value="all">Every page</option>
              <option value="home">Home page only</option>
            </select>
          </div>
          <div>
            <label htmlFor="delay_seconds" className={labelClass}>Wait (seconds)</label>
            <input id="delay_seconds" name="delay_seconds" type="number" min={0} max={120} value={v.delay_seconds} onChange={(e) => set("delay_seconds", Number(e.target.value))} className={inputClass} />
          </div>
          <div>
            <label htmlFor="frequency_days" className={labelClass}>Show again after (days)</label>
            <input id="frequency_days" name="frequency_days" type="number" min={0} max={365} value={v.frequency_days} onChange={(e) => set("frequency_days", Number(e.target.value))} className={inputClass} />
          </div>
        </div>
        <p className="text-xs font-light text-gray-400 -mt-2">
          &quot;Show again after&quot; is how long a visitor who closed it is left alone. Someone who signed up never sees it again.
          Pop-ups never appear on the Contact, account or admin pages.
        </p>

        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" name="enabled" checked={v.enabled} onChange={(e) => set("enabled", e.target.checked)} className="w-4 h-4 accent-[#b8960c]" />
          <span className="text-sm text-charcoal">Switched on (visitors see it)</span>
        </label>
      </ActionForm>

      <div className="xl:sticky xl:top-8">
        <p className={labelClass}>Preview</p>
        <div className="bg-charcoal/50 rounded-sm p-5 sm:p-6 flex justify-center">
          <PopupCard key={v.kind} popup={v} />
        </div>
      </div>
    </div>
  );
}
