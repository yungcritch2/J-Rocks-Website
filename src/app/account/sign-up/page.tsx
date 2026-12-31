import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/ui/AuthCard";
import { ActionForm } from "@/components/ui/forms";
import { inputClass, labelClass, linkClass } from "@/components/ui/styles";
import { getCustomer } from "@/lib/auth/customer";
import { signUpCustomer } from "../actions";

export default async function SignUpPage() {
  if (await getCustomer()) redirect("/account");
  return (
    <AuthCard
      eyebrow="Your account"
      title="Create an account"
      intro="Send inquiries without retyping your details and follow each piece as it moves along."
      footer={
        <>
          Already have one? <Link href="/account/sign-in" className={linkClass}>Sign in</Link>
        </>
      }
    >
      <ActionForm action={signUpCustomer} submitLabel="Create account" pendingLabel="Creating...">
        <div>
          <label htmlFor="name" className={labelClass}>Full name</label>
          <input id="name" name="name" required autoComplete="name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email address</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>Phone number (optional)</label>
          <input id="phone" name="phone" type="tel" autoComplete="tel" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <input id="password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
          <p className="text-xs font-light text-gray-400 mt-2">At least 8 characters.</p>
        </div>
        <div>
          <label htmlFor="confirm" className={labelClass}>Type it again</label>
          <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
        </div>
        {/* Hidden from people; bots fill it in and are turned away. */}
        <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <p className="text-xs font-light text-gray-400">
          By creating an account you agree to how we handle your details, described in our{" "}
          <Link href="/privacy" className="underline underline-offset-2">privacy page</Link>.
        </p>
      </ActionForm>
    </AuthCard>
  );
}
