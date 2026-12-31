import Link from "next/link";
import { ActionForm } from "@/components/ui/forms";
import { inputClass, labelClass, linkClass } from "@/components/ui/styles";
import { requestPasswordReset, resetPassword } from "@/lib/auth/reset-actions";

type Kind = "admin" | "customer";

export function ForgotForm({ kind }: { kind: Kind }) {
  return (
    <ActionForm
      action={requestPasswordReset.bind(null, kind)}
      submitLabel="Email me a reset link"
      hideFieldsOnSuccess
    >
      <div>
        <label htmlFor="email" className={labelClass}>Email address</label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>
    </ActionForm>
  );
}

export function ResetForm({ kind, token }: { kind: Kind; token: string }) {
  const signIn = kind === "admin" ? "/admin/sign-in" : "/account/sign-in";
  return (
    <ActionForm
      action={resetPassword.bind(null, kind)}
      submitLabel="Set new password"
      hideFieldsOnSuccess
      after={<Link href={signIn} className={linkClass}>Go to sign in</Link>}
    >
      <input type="hidden" name="token" value={token} />
      <div>
        <label htmlFor="password" className={labelClass}>New password</label>
        <input id="password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
        <p className="text-xs font-light text-gray-400 mt-2">
          At least {kind === "admin" ? 10 : 8} characters.
        </p>
      </div>
      <div>
        <label htmlFor="confirm" className={labelClass}>Type it again</label>
        <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
      </div>
    </ActionForm>
  );
}
