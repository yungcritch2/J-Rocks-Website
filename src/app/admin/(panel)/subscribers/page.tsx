import { Empty, PageTitle, Pager, pageFrom } from "@/components/admin/bits";
import { ConfirmButton } from "@/components/ui/forms";
import { btnOutline, cardClass } from "@/components/ui/styles";
import { SUBSCRIBER_PAGE_SIZE, listSubscribers } from "@/db/queries/popups";
import { requireAdmin } from "@/lib/auth/admin";
import { fmtDateTime } from "@/lib/format";
import { removeSubscriber } from "../actions";

export default async function SubscribersPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireAdmin();
  const page = pageFrom((await searchParams).page);
  const { rows, total } = await listSubscribers(page);
  return (
    <>
      <PageTitle title="Subscribers" hint={`${total} ${total === 1 ? "person has" : "people have"} left their email in a pop-up.`}>
        <a href="/api/admin/export/subscribers" download className={btnOutline}>Download spreadsheet</a>
      </PageTitle>
      {rows.length === 0 ? (
        <Empty>Nobody yet. Switch on a sign-up pop-up under Pop-ups to start collecting emails.</Empty>
      ) : (
        <ul className={`${cardClass} divide-y divide-gray-100`}>
          {rows.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-5 py-4">
              <div className="min-w-0">
                <p className="text-sm text-charcoal break-all">{s.email}</p>
                <p className="text-xs font-light text-gray-warm">
                  {fmtDateTime(s.created_at)}
                  {s.popup_name ? ` · from "${s.popup_name}"` : ""}
                </p>
              </div>
              <ConfirmButton action={removeSubscriber.bind(null, s.id)} label="Remove" confirmLabel="Yes, remove" />
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={total} pageSize={SUBSCRIBER_PAGE_SIZE} hrefFor={(p) => `/admin/subscribers?page=${p}`} />
      <p className="text-xs font-light text-gray-400 mt-6">
        If someone asks to be taken off the list, remove them here. Any email you send this list must include a way to unsubscribe.
      </p>
    </>
  );
}
