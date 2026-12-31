import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/ui/AuthCard";
import { ActionForm } from "@/components/ui/forms";
import { inputClass, labelClass, linkClass } from "@/components/ui/styles";
import { getCustomer } from "@/lib/auth/customer";
import { signInCustomer } from "../actions";

export default async function SignInPage() {
  if (await getCustomer()) redirect("/account");
  return (
    <AuthCard
      eyebrow="Your account"
      title="Sign in"
      intro="Follow your custom piece and send new inquiries faster."
      footer={
        <>
          New here? <Link href="/account/sign-up" className={linkClass}>Create an account</Link>
          <span className="mx-2 text-gray-300">|</span>
          <Link href="/account/forgot" className={linkClass}>Forgot password?</Link>
        </>
      }
    >
      <ActionForm action={signInCustomer} submitLabel="Sign in" pendingLabel="Signing in...">
        <div>
          <label htmlFor="email" className={labelClass}>Email address</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
        </div>
        <div>
          <label htmlFor="password" className={labelClass}>Password</label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
        </div>
      </ActionForm>
    </AuthCard>
  );
}
