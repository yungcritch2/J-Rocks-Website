import Link from "next/link";
import { PageTitle } from "@/components/admin/bits";
import PopupForm, { blankPopup } from "@/components/admin/PopupForm";
import { requireAdmin } from "@/lib/auth/admin";
import { savePopup } from "../../actions";

export default async function NewPopupPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/popups" className="text-xs font-light tracking-wider uppercase text-gray-warm hover:text-gold">
        &larr; All pop-ups
      </Link>
      <div className="mt-3">
        <PageTitle title="New pop-up" />
      </div>
      <PopupForm action={savePopup.bind(null, null)} initial={blankPopup} submitLabel="Create pop-up" />
    </>
  );
}
