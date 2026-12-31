import Link from "next/link";
import { StatusChip } from "@/components/admin/bits";
import { ActionForm } from "@/components/ui/forms";
import { btnPrimary, cardClass, inputClass, labelClass } from "@/components/ui/styles";
import { listInquiriesForCustomer } from "@/db/queries/inquiries";
import { requireCustomer } from "@/lib/auth/customer";
import { fmtDate } from "@/lib/format";
import { customerStatusLabels, labelFor, pieceTypes } from "@/lib/inquiry-options";
import { changeCustomerPassword, signOutCustomer, updateProfile } from "./actions";

export default async function AccountPage() {
  const me = await requireCustomer();
  const inquiries = await listInquiriesForCustomer(me.id);
  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
        <div>
          <span className="text-xs font-light tracking-[0.4em] uppercase text-gold mb-3 block">Your account</span>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-charcoal">
            Welcome, {me.name.split(" ")[0]}
          </h1>
        </div>
        <form action={signOutCustomer}>
          <button type="submit" className="text-sm font-light text-gray-warm hover:text-gold underline underline-offset-4">
            Sign out
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-2xl font-semibold text-charcoal">Your inquiries</h2>
            <Link href="/contact" className={btnPrimary}>Start a piece</Link>
          </div>
          {inquiries.length === 0 ? (
            <div className={`${cardClass} p-8 text-sm font-light text-gray-warm`}>
              Nothing here yet. Inquiries you send while signed in appear here, with where each one stands.
            </div>
          ) : (
            <ul className={`${cardClass} divide-y divide-gray-100`}>
              {inquiries.map((q) => (
                <li key={q.id} className="p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-2">
                    <p className="text-charcoal">
                      {labelFor(pieceTypes, q.piece_type)}
                      <span className="text-gray-400 font-light text-sm"> · {q.ref}</span>
                    </p>
                    <StatusChip status={q.status} label={customerStatusLabels[q.status]} />
                  </div>
                  <p className="text-sm font-light text-gray-warm line-clamp-3 whitespace-pre-line break-words">{q.message}</p>
                  <p className="text-xs font-light text-gray-400 mt-2">Sent {fmtDate(q.created_at)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="space-y-8">
          <section className={`${cardClass} p-6`}>
            <h2 className="font-heading text-xl font-semibold text-charcoal mb-5">Your details</h2>
            <ActionForm action={updateProfile} submitLabel="Save" pendingLabel="Saving...">
              <div>
                <label htmlFor="name" className={labelClass}>Full name</label>
                <input id="name" name="name" required defaultValue={me.name} autoComplete="name" className={inputClass} />
              </div>
              <div>
                <label htmlFor="phone" className={labelClass}>Phone number</label>
                <input id="phone" name="phone" type="tel" defaultValue={me.phone} autoComplete="tel" className={inputClass} />
              </div>
              <p className="text-xs font-light text-gray-400 break-all">Signed in as {me.email}</p>
            </ActionForm>
          </section>

          <section className={`${cardClass} p-6`}>
            <h2 className="font-heading text-xl font-semibold text-charcoal mb-5">Change password</h2>
            <ActionForm action={changeCustomerPassword} submitLabel="Change password" pendingLabel="Saving...">
              <div>
                <label htmlFor="current" className={labelClass}>Current password</label>
                <input id="current" name="current" type="password" required autoComplete="current-password" className={inputClass} />
              </div>
              <div>
                <label htmlFor="password" className={labelClass}>New password</label>
                <input id="password" name="password" type="password" required autoComplete="new-password" className={inputClass} />
              </div>
              <div>
                <label htmlFor="confirm" className={labelClass}>New password again</label>
                <input id="confirm" name="confirm" type="password" required autoComplete="new-password" className={inputClass} />
              </div>
            </ActionForm>
          </section>
        </div>
      </div>
    </div>
  );
}
