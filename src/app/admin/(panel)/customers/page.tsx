import Link from "next/link";
import { Empty, PageTitle, Pager, pageFrom } from "@/components/admin/bits";
import { ConfirmButton } from "@/components/ui/forms";
import { btnOutline, cardClass, inputClass, linkClass } from "@/components/ui/styles";
import { CONTACT_PAGE_SIZE, listContacts } from "@/db/queries/customers";
import { requireAdmin } from "@/lib/auth/admin";
import { fmtDate } from "@/lib/format";
import { removeCustomer } from "../actions";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const page = pageFrom(sp.page);
  const { rows, total } = await listContacts({ q, page });

  return (
    <>
      <PageTitle title="Customers" hint="Everyone who made an account or sent an inquiry, one row per email.">
        <a href="/api/admin/export/customers" download className={btnOutline}>Download spreadsheet</a>
      </PageTitle>

      <form method="get" action="/admin/customers" className="flex gap-3 mb-6 max-w-xl">
        <input name="q" defaultValue={q} placeholder="Search name, email or phone" aria-label="Search customers" className={inputClass} />
        <button type="submit" className={btnOutline}>Search</button>
      </form>

      {rows.length === 0 ? (
        <Empty>{q ? "Nobody matches that." : "No customers yet."}</Empty>
      ) : (
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-[11px] font-light tracking-wider uppercase text-gray-400 border-b border-gray-100">
                <th className="px-4 py-3 font-light">Name</th>
                <th className="px-4 py-3 font-light">Email</th>
                <th className="px-4 py-3 font-light">Phone</th>
                <th className="px-4 py-3 font-light">Account</th>
                <th className="px-4 py-3 font-light">Inquiries</th>
                <th className="px-4 py-3 font-light"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map((c) => (
                <tr key={c.email} className="align-top">
                  <td className="px-4 py-4 text-charcoal whitespace-nowrap">{c.name}</td>
                  <td className="px-4 py-4 font-light">
                    <a href={`mailto:${c.email}`} className={linkClass}>{c.email}</a>
                  </td>
                  <td className="px-4 py-4 font-light text-gray-warm whitespace-nowrap">{c.phone || "-"}</td>
                  <td className="px-4 py-4 font-light text-gray-warm whitespace-nowrap">
                    {c.customer_id ? `Since ${fmtDate(c.joined_at)}` : "No account"}
                  </td>
                  <td className="px-4 py-4 font-light whitespace-nowrap">
                    {c.inquiry_count > 0 ? (
                      <Link href={`/admin/inquiries?q=${encodeURIComponent(c.email)}`} className={linkClass}>
                        {c.inquiry_count} · last {fmtDate(c.last_inquiry_at)}
                      </Link>
                    ) : (
                      <span className="text-gray-400">None</span>
                    )}
                  </td>
                  <td className="px-4 py-4 text-right">
                    {c.customer_id && (
                      <ConfirmButton action={removeCustomer.bind(null, c.customer_id)} label="Delete account" confirmLabel="Yes, delete account" />
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pager
        page={page}
        total={total}
        pageSize={CONTACT_PAGE_SIZE}
        hrefFor={(p) => `/admin/customers?${new URLSearchParams({ ...(q ? { q } : {}), page: String(p) })}`}
      />
      <p className="text-xs font-light text-gray-400 mt-6">
        Deleting an account removes the customer&apos;s login. Their inquiries stay in Inquiries until you delete those too.
      </p>
    </>
  );
}
