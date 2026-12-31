import Link from "next/link";
import { Empty, PageTitle, StatusChip } from "@/components/admin/bits";
import { cardClass, linkClass } from "@/components/ui/styles";
import { countCustomers } from "@/db/queries/customers";
import { listInquiries, statusCounts } from "@/db/queries/inquiries";
import { listSubscribers } from "@/db/queries/popups";
import { requireAdmin } from "@/lib/auth/admin";
import { fmtDateTime } from "@/lib/format";
import { labelFor, pieceTypes } from "@/lib/inquiry-options";

export default async function AdminOverviewPage() {
  const admin = await requireAdmin();
  const [counts, latest, customers, subscribers] = await Promise.all([
    statusCounts(),
    listInquiries({ page: 1 }),
    countCustomers(),
    listSubscribers(1, 1),
  ]);
  const open = (counts.contacted ?? 0) + (counts.in_progress ?? 0);
  const stats = [
    { label: "New inquiries", value: counts.new ?? 0, href: "/admin/inquiries?status=new" },
    { label: "In conversation or in progress", value: open, href: "/admin/inquiries" },
    { label: "Customer accounts", value: customers, href: "/admin/customers" },
    { label: "Pop-up sign-ups", value: subscribers.total, href: "/admin/subscribers" },
  ];
  return (
    <>
      <PageTitle title={`Welcome${admin.name ? `, ${admin.name.split(" ")[0]}` : ""}`} hint="What's come in through the website." />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`${cardClass} p-5 hover:border-gold/40 transition-colors`}>
            <p className="font-heading text-4xl font-semibold text-charcoal">{s.value}</p>
            <p className="text-xs font-light tracking-wider uppercase text-gray-warm mt-2">{s.label}</p>
          </Link>
        ))}
      </div>

      <div className="flex items-end justify-between mb-4">
        <h2 className="font-heading text-2xl font-semibold text-charcoal">Latest inquiries</h2>
        <Link href="/admin/inquiries" className={`text-sm font-light ${linkClass}`}>See all</Link>
      </div>
      {latest.rows.length === 0 ? (
        <Empty>No inquiries yet. When someone fills in the form on the Contact page, it shows up here.</Empty>
      ) : (
        <ul className={`${cardClass} divide-y divide-gray-100`}>
          {latest.rows.slice(0, 6).map((q) => (
            <li key={q.id}>
              <Link href={`/admin/inquiries/${q.id}`} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4 hover:bg-marble transition-colors">
                <div className="min-w-0">
                  <p className="text-sm text-charcoal truncate">{q.name}</p>
                  <p className="text-xs font-light text-gray-warm truncate">
                    {labelFor(pieceTypes, q.piece_type)} · {fmtDateTime(q.created_at)}
                  </p>
                </div>
                <StatusChip status={q.status} />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
