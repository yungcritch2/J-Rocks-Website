"use client";

import { startTransition, useActionState, useState } from "react";
import type { ActionState } from "@/lib/validate";
import { btnPrimary } from "@/components/ui/styles";

type Action = (prev: ActionState, fd: FormData) => Promise<ActionState>;

// One form wrapper for the whole site: runs a server action, keeps what was
// typed if it fails, and shows the error or success message in place.
export function ActionForm({
  action,
  children,
  submitLabel,
  pendingLabel = "Working...",
  className = "space-y-5",
  hideFieldsOnSuccess = false,
  after,
}: {
  action: Action;
  children?: React.ReactNode;
  submitLabel: string;
  pendingLabel?: string;
  className?: string;
  hideFieldsOnSuccess?: boolean;
  after?: React.ReactNode; // shown under the message once it worked
}) {
  const [state, run, pending] = useActionState(action, {} as ActionState);
  const done = Boolean(state.ok) && hideFieldsOnSuccess;
  return (
    <form
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => run(fd));
      }}
    >
      {!done && children}
      {state.error && (
        <p role="alert" className="text-sm text-red-800 bg-red-50 border border-red-100 rounded-sm px-4 py-3">
          {state.error}
        </p>
      )}
      {state.ok && state.message && (
        <p role="status" className="text-sm text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-sm px-4 py-3">
          {state.message}
        </p>
      )}
      {!done && (
        <button type="submit" disabled={pending} className={btnPrimary}>
          {pending ? pendingLabel : submitLabel}
        </button>
      )}
      {state.ok && after}
    </form>
  );
}

// Delete needs two clicks, in place: no browser pop-up to click through.
export function ConfirmButton({
  action,
  label = "Delete",
  confirmLabel = "Yes, delete",
}: {
  action: () => Promise<void>;
  label?: string;
  confirmLabel?: string;
}) {
  const [armed, setArmed] = useState(false);
  if (!armed) {
    return (
      <button
        type="button"
        onClick={() => setArmed(true)}
        className="text-xs font-light tracking-wider uppercase text-red-700 hover:text-red-900"
      >
        {label}
      </button>
    );
  }
  return (
    <form action={action} className="inline-flex items-center gap-3">
      <button
        type="submit"
        className="text-xs tracking-wider uppercase text-white bg-red-700 hover:bg-red-800 px-3 py-1.5 rounded-sm"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setArmed(false)}
        className="text-xs font-light tracking-wider uppercase text-gray-warm hover:text-charcoal"
      >
        Cancel
      </button>
    </form>
  );
}
