import { PageTitle } from "@/components/admin/bits";
import { ActionForm, ConfirmButton } from "@/components/ui/forms";
import { cardClass, inputClass, labelClass } from "@/components/ui/styles";
import { listAdmins } from "@/db/queries/admins";
import { requireAdmin } from "@/lib/auth/admin";
import { emailConfigured } from "@/lib/email";
import { fmtDate } from "@/lib/format";
import { siteConfig, siteUrl } from "@/lib/site-config";
import { addAdmin, changeAdminPassword, removeAdmin } from "../actions";

export default async function SettingsPage() {
  const me = await requireAdmin();
  const admins = await listAdmins();
  const email = emailConfigured();
  const checks: [string, boolean, string][] = [
    ["Database", true, "Connected. Inquiries, accounts and pop-ups are being saved."],
    [
      "Email",
      email,
      email
        ? `On. New inquiries are emailed to ${process.env.NOTIFY_EMAIL || siteConfig.contactEmail}, customers get a confirmation, and password reset links work.`
        : "Off. Everything is still saved here, but nobody is emailed and password reset links can't be sent. Add RESEND_API_KEY and EMAIL_FROM to switch it on.",
    ],
    ["Site address", Boolean(process.env.SITE_URL), `Links in emails point to ${siteUrl()}.`],
  ];

  return (
    <>
      <PageTitle title="Settings" />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <section className={`${cardClass} p-6 sm:p-8`}>
          <h2 className="font-heading text-2xl font-semibold text-charcoal mb-6">Change your password</h2>
          <ActionForm action={changeAdminPassword} submitLabel="Change password" pendingLabel="Saving...">
            <div>
              <label htmlFor="current" className={labelClass}>Current password</label>
              <input id="current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
            </div>
            <div>
              <label htmlFor="password" className={labelClass}>New password (10+ characters)</label>
              <input id="password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
            </div>
            <div>
              <label htmlFor="confirm" className={labelClass}>New password again</label>
              <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
            </div>
          </ActionForm>
        </section>

        <section className={`${cardClass} p-6 sm:p-8`}>
          <h2 className="font-heading text-2xl font-semibold text-charcoal mb-6">Connections</h2>
          <ul className="space-y-5">
            {checks.map(([name, ok, detail]) => (
              <li key={name} className="flex gap-4">
                <span aria-hidden="true" className={`mt-1.5 w-2.5 h-2.5 rounded-full flex-shrink-0 ${ok ? "bg-emerald-500" : "bg-amber-400"}`} />
                <div>
                  <p className="text-sm text-charcoal">{name}</p>
                  <p className="text-sm font-light text-gray-warm">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${cardClass} p-6 sm:p-8 lg:col-span-2`}>
          <h2 className="font-heading text-2xl font-semibold text-charcoal mb-2">Who can sign in to the admin</h2>
          <p className="text-sm font-light text-gray-warm mb-6">
            Everyone here sees all inquiries and customer details. Only add people you trust with them.
          </p>
          <ul className="divide-y divide-gray-100 mb-8">
            {admins.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                <div>
                  <p className="text-sm text-charcoal">
                    {a.name || a.email}
                    {a.id === me.id && <span className="text-gray-400 font-light"> (you)</span>}
                  </p>
                  <p className="text-xs font-light text-gray-warm">{a.email} · added {fmtDate(a.created_at)}</p>
                </div>
                {a.id !== me.id && (
                  <ConfirmButton action={removeAdmin.bind(null, a.id)} label="Remove access" confirmLabel="Yes, remove" />
                )}
              </li>
            ))}
          </ul>
          <h3 className={labelClass}>Add someone</h3>
          <ActionForm action={addAdmin} submitLabel="Add admin" pendingLabel="Adding..." className="space-y-5 max-w-3xl">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <input name="name" required placeholder="Their name" aria-label="Their name" autoComplete="off" className={inputClass} />
              <input name="email" type="email" required placeholder="Their email" aria-label="Their email" autoComplete="off" className={inputClass} />
              <input name="password" type="password" required placeholder="Starting password (10+)" aria-label="Starting password" autoComplete="new-password" className={inputClass} />
            </div>
          </ActionForm>
        </section>
      </div>
    </>
  );
}
