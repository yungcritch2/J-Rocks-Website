import Link from "next/link";
import { Empty, PageTitle, Pager, StatusChip, pageFrom } from "@/components/admin/bits";
import { btnOutline, cardClass, inputClass } from "@/components/ui/styles";
import { PAGE_SIZE, listInquiries, statusCounts } from "@/db/queries/inquiries";
import { requireAdmin } from "@/lib/auth/admin";
import { fmtDateTime } from "@/lib/format";
import { budgets, labelFor, pieceTypes, statusLabels, statuses } from "@/lib/inquiry-options";

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const status = (statuses as readonly string[]).includes(sp.status ?? "") ? sp.status : undefined;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = pageFrom(sp.page);
  const [{ rows, total }, counts] = await Promise.all([listInquiries({ status, q, page }), statusCounts()]);
  const all = Object.values(counts).reduce((a, b) => a + b, 0);

  const href = (o: { status?: string; page?: number }) => {
    const p = new URLSearchParams();
    if (o.status) p.set("status", o.status);
    if (q) p.set("q", q);
    if (o.page && o.page > 1) p.set("page", String(o.page));
    const s = p.toString();
    return `/admin/inquiries${s ? `?${s}` : ""}`;
  };
  const tab = (active: boolean) =>
    `px-3.5 py-2 text-xs tracking-wider uppercase rounded-sm border whitespace-nowrap transition-colors ${
      active ? "bg-charcoal text-white border-charcoal" : "bg-white text-gray-warm border-gray-200 hover:border-gold hover:text-gold"
    }`;

  return (
    <>
      <PageTitle title="Inquiries" hint="Everything sent through the form on the Contact page.">
        <a href="/api/admin/export/inquiries" download className={btnOutline}>Download spreadsheet</a>
      </PageTitle>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        <Link href={href({})} className={tab(!status)}>All ({all})</Link>
        {statuses.map((s) => (
          <Link key={s} href={href({ status: s })} className={tab(status === s)}>
            {statusLabels[s]} ({counts[s] ?? 0})
          </Link>
        ))}
      </div>

      <form method="get" action="/admin/inquiries" className="flex gap-3 mb-6 max-w-xl">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Search name, email, phone, reference or message" aria-label="Search inquiries" className={inputClass} />
        <button type="submit" className={btnOutline}>Search</button>
      </form>

      {rows.length === 0 ? (
        <Empty>{q || status ? "Nothing matches that." : "No inquiries yet."}</Empty>
      ) : (
        <ul className={`${cardClass} divide-y divide-gray-100`}>
          {rows.map((r) => (
            <li key={r.id}>
              <Link href={`/admin/inquiries/${r.id}`} className="grid grid-cols-[1fr_auto] sm:grid-cols-[1.3fr_1fr_auto] items-center gap-x-6 gap-y-1 px-5 py-4 hover:bg-marble transition-colors">
                <div className="min-w-0">
                  <p className="text-sm text-charcoal truncate">
                    {r.name}
                    <span className="text-gray-400 font-light"> · {r.ref}</span>
                  </p>
                  <p className="text-xs font-light text-gray-warm truncate">{r.message}</p>
                </div>
                <div className="hidden sm:block min-w-0 text-xs font-light text-gray-warm">
                  <p className="truncate">
                    {labelFor(pieceTypes, r.piece_type)}
                    {r.budget ? ` · ${labelFor(budgets, r.budget)}` : ""}
                    {r.image_count > 0 ? ` · ${r.image_count} photo${r.image_count > 1 ? "s" : ""}` : ""}
                  </p>
                  <p>{fmtDateTime(r.created_at)}</p>
                </div>
                <StatusChip status={r.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={total} pageSize={PAGE_SIZE} hrefFor={(p) => href({ status, page: p })} />
    </>
  );
}
