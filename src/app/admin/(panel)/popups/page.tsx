import Link from "next/link";
import { Empty, PageTitle } from "@/components/admin/bits";
import { btnOutline, btnPrimary, cardClass } from "@/components/ui/styles";
import { listPopups } from "@/db/queries/popups";
import { requireAdmin } from "@/lib/auth/admin";
import { togglePopup } from "../actions";

export default async function PopupsPage() {
  await requireAdmin();
  const popups = await listPopups();
  return (
    <>
      <PageTitle title="Pop-ups" hint="Messages that appear over the site. Switch them on and off here; the site follows right away.">
        <Link href="/admin/popups/new" className={btnPrimary}>New pop-up</Link>
      </PageTitle>
      {popups.length === 0 ? (
        <Empty>No pop-ups yet. Make one to collect emails or announce something.</Empty>
      ) : (
        <ul className="space-y-4">
          {popups.map((p) => (
            <li key={p.id} className={`${cardClass} p-5 sm:p-6 flex flex-wrap items-center justify-between gap-5`}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-3 mb-1">
                  <p className="text-charcoal">{p.name}</p>
                  <span className={`text-[11px] tracking-wider uppercase border rounded-full px-2.5 py-1 ${p.enabled ? "bg-emerald-50 text-emerald-900 border-emerald-200" : "bg-gray-50 text-gray-600 border-gray-200"}`}>
                    {p.enabled ? "On" : "Off"}
                  </span>
                </div>
                <p className="text-sm font-light text-gray-warm truncate">&ldquo;{p.title}&rdquo;</p>
                <p className="text-xs font-light text-gray-400 mt-1">
                  {p.kind === "signup" ? `Collects emails · ${p.signups} sign-up${p.signups === 1 ? "" : "s"}` : "Announcement"}
                  {" · "}
                  {p.pages === "all" ? "every page" : "home page only"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <form action={togglePopup.bind(null, p.id, !p.enabled)}>
                  <button type="submit" className={btnOutline}>{p.enabled ? "Switch off" : "Switch on"}</button>
                </form>
                <Link href={`/admin/popups/${p.id}`} className={btnOutline}>Edit</Link>
              </div>
            </li>
          ))}
        </ul>
      )}
      {popups.filter((p) => p.enabled).length > 1 && (
        <p className="text-xs font-light text-gray-400 mt-6">
          More than one is on. A visitor sees one at a time: the most recently edited one they haven&apos;t closed.
        </p>
      )}
    </>
  );
}
