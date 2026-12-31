import Link from "next/link";
import AuthCard from "@/components/ui/AuthCard";
import { ActionForm } from "@/components/ui/forms";
import { inputClass, labelClass, linkClass } from "@/components/ui/styles";
import { dbConfigured } from "@/db";
import { countAdmins } from "@/db/queries/admins";
import { setupFirstAdmin } from "../auth-actions";

// One-time page that creates the owner's account: /admin/setup?code=<ADMIN_SETUP_CODE>
export default async function AdminSetupPage({
  searchParams,
}: {
  searchParams: Promise<{ code?: string }>;
}) {
  const { code = "" } = await searchParams;
  const ready = dbConfigured();
  const alreadyDone = ready && (await countAdmins()) > 0;

  return (
    <div className="min-h-screen flex items-center px-6 py-16">
      <AuthCard
        eyebrow="J Rock's"
        title="Create the owner account"
        intro={alreadyDone || !ready ? undefined : "This page works once. After this, sign in at /admin."}
      >
        {!ready ? (
          <p className="text-sm font-light text-gray-warm">
            The database isn&apos;t connected yet. Add DATABASE_URL in the hosting settings and redeploy.
          </p>
        ) : alreadyDone ? (
          <p className="text-sm font-light text-gray-warm">
            Setup is already done.{" "}
            <Link href="/admin/sign-in" className={linkClass}>Sign in</Link>
          </p>
        ) : (
          <ActionForm action={setupFirstAdmin} submitLabel="Create account" pendingLabel="Creating...">
            <input type="hidden" name="code" value={code} />
            <div>
              <label htmlFor="name" className={labelClass}>Your name</label>
              <input id="name" name="name" required autoComplete="name" className={inputClass} />
            </div>
            <div>
              <label htmlFor="email" className={labelClass}>Email</label>
              <input id="email" name="email" type="email" required autoComplete="username" className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className={labelClass}>Password</label>
              <input id="password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
              <p className="text-xs font-light text-gray-400 mt-2">At least 10 characters.</p>
            </div>
            <div>
              <label htmlFor="confirm" className={labelClass}>Type it again</label>
              <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
            </div>
          </ActionForm>
        )}
      </AuthCard>
    </div>
  );
}
