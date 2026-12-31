import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusChip } from "@/components/admin/bits";
import { ActionForm, ConfirmButton } from "@/components/ui/forms";
import { btnOutline, cardClass, inputClass, labelClass, linkClass } from "@/components/ui/styles";
import { getInquiry, listInquiryImages } from "@/db/queries/inquiries";
import { requireAdmin } from "@/lib/auth/admin";
import { fmtDateTime } from "@/lib/format";
import { budgets, labelFor, pieceTypes, statusLabels, statuses, timelines } from "@/lib/inquiry-options";
import { removeInquiry, saveInquiry } from "../../actions";

export default async function InquiryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id: raw } = await params;
  if (!/^\d{1,9}$/.test(raw)) notFound();
  const id = Number(raw);
  const q = await getInquiry(id);
  if (!q) notFound();
  const images = await listInquiryImages(id);

  const facts: [string, string][] = [
    ["Piece", labelFor(pieceTypes, q.piece_type)],
    ["Budget", labelFor(budgets, q.budget)],
    ["Timeline", labelFor(timelines, q.timeline)],
    ["Received", fmtDateTime(q.created_at)],
  ];
  const subject = encodeURIComponent(`Your custom piece inquiry (${q.ref})`);

  return (
    <>
      <Link href="/admin/inquiries" className="text-xs font-light tracking-wider uppercase text-gray-warm hover:text-gold">
        &larr; All inquiries
      </Link>
      <div className="flex flex-wrap items-center gap-4 mt-3 mb-8">
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">{q.name}</h1>
        <StatusChip status={q.status} />
        <span className="text-sm font-light text-gray-400">{q.ref}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <section className={`${cardClass} p-6 sm:p-8`}>
            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-5 mb-8">
              {facts.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-[11px] font-light tracking-wider uppercase text-gray-400 mb-1">{k}</dt>
                  <dd className="text-sm text-charcoal">{v}</dd>
                </div>
              ))}
            </dl>
            <h2 className={labelClass}>Their vision</h2>
            <p className="text-sm font-light leading-relaxed text-charcoal whitespace-pre-wrap break-words">{q.message}</p>
          </section>

          <section className={`${cardClass} p-6 sm:p-8`}>
            <h2 className={labelClass}>Inspiration photos</h2>
            {images.length === 0 ? (
              <p className="text-sm font-light text-gray-warm">None attached.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((img) => (
                  <a key={img.id} href={`/api/admin/inquiries/${id}/images/${img.id}`} target="_blank" rel="noopener noreferrer" className="block aspect-square bg-marble border border-gray-100 rounded-sm overflow-hidden hover:border-gold transition-colors">
                    {/* Admin-only photos straight from the database: next/image can't load them. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={`/api/admin/inquiries/${id}/images/${img.id}`} alt="Inspiration photo from the customer" className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className={`${cardClass} p-6`}>
            <h2 className={labelClass}>Contact</h2>
            <p className="text-sm text-charcoal break-all">{q.email}</p>
            <p className="text-sm font-light text-gray-warm mb-4">{q.phone || "No phone given"}</p>
            <div className="flex flex-wrap gap-2">
              <a href={`mailto:${q.email}?subject=${subject}`} className={btnOutline}>Email</a>
              {q.phone && <a href={`tel:${q.phone.replace(/[^\d+]/g, "")}`} className={btnOutline}>Call</a>}
            </div>
            <p className="text-xs font-light text-gray-400 mt-4">
              {q.customer_id ? "Sent while signed in to a customer account. " : "Sent without an account. "}
              <Link href={`/admin/inquiries?q=${encodeURIComponent(q.email)}`} className={linkClass}>
                All from this email
              </Link>
            </p>
          </section>

          <section className={`${cardClass} p-6`}>
            <ActionForm action={saveInquiry.bind(null, id)} submitLabel="Save" pendingLabel="Saving...">
              <div>
                <label htmlFor="status" className={labelClass}>Status</label>
                <select id="status" name="status" defaultValue={q.status} className={inputClass}>
                  {statuses.map((s) => (
                    <option key={s} value={s}>{statusLabels[s]}</option>
                  ))}
                </select>
                <p className="text-xs font-light text-gray-400 mt-2">
                  A customer with an account sees the status on their account page. They never see your notes.
                </p>
              </div>
              <div>
                <label htmlFor="notes" className={labelClass}>Private notes</label>
                <textarea id="notes" name="notes" rows={6} defaultValue={q.admin_notes} placeholder="Quote given, stones discussed, deposit, next step..." className={`${inputClass} resize-y`} />
              </div>
            </ActionForm>
          </section>

          <div className="px-1">
            <ConfirmButton action={removeInquiry.bind(null, id)} label="Delete this inquiry" confirmLabel="Yes, delete it for good" />
          </div>
        </div>
      </div>
    </>
  );
}
