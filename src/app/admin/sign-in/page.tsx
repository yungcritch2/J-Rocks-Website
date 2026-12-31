import Link from "next/link";
import { redirect } from "next/navigation";
import AuthCard from "@/components/ui/AuthCard";
import { ActionForm } from "@/components/ui/forms";
import { inputClass, labelClass, linkClass } from "@/components/ui/styles";
import { dbConfigured } from "@/db";
import { getAdmin } from "@/lib/auth/admin";
import { signInAdmin } from "../auth-actions";

export default async function AdminSignInPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="min-h-screen flex items-center px-6 py-16">
      <AuthCard
        eyebrow="J Rock's"
        title="Admin sign in"
        footer={<Link href="/admin/forgot" className={linkClass}>Forgot your password?</Link>}
      >
        {!dbConfigured() && (
          <p className="text-sm text-amber-900 bg-amber-50 border border-amber-100 rounded-sm px-4 py-3 mb-5">
            The database isn&apos;t connected yet. Add DATABASE_URL in the hosting settings and redeploy.
          </p>
        )}
        <ActionForm action={signInAdmin} submitLabel="Sign in" pendingLabel="Signing in...">
          <div>
            <label htmlFor="email" className={labelClass}>Email</label>
            <input id="email" name="email" type="email" required autoComplete="username" className={inputClass} />
          </div>
          <div>
            <label htmlFor="password" className={labelClass}>Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className={inputClass} />
          </div>
        </ActionForm>
      </AuthCard>
    </div>
  );
}
