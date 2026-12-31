import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/bits";
import PopupForm from "@/components/admin/PopupForm";
import { ConfirmButton } from "@/components/ui/forms";
import { getPopup } from "@/db/queries/popups";
import { requireAdmin } from "@/lib/auth/admin";
import { removePopup, savePopup } from "../../actions";

export default async function EditPopupPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id: raw } = await params;
  if (!/^\d{1,9}$/.test(raw)) notFound();
  const id = Number(raw);
  const popup = await getPopup(id);
  if (!popup) notFound();
  return (
    <>
      <Link href="/admin/popups" className="text-xs font-light tracking-wider uppercase text-gray-warm hover:text-gold">
        &larr; All pop-ups
      </Link>
      <div className="mt-3">
        <PageTitle title={popup.name}>
          <ConfirmButton action={removePopup.bind(null, id)} label="Delete pop-up" />
        </PageTitle>
      </div>
      <PopupForm
        action={savePopup.bind(null, id)}
        submitLabel="Save changes"
        initial={{
          name: popup.name,
          kind: popup.kind,
          enabled: popup.enabled,
          eyebrow: popup.eyebrow,
          title: popup.title,
          body: popup.body,
          button_label: popup.button_label,
          button_href: popup.button_href,
          success_message: popup.success_message,
          pages: popup.pages,
          delay_seconds: popup.delay_seconds,
          frequency_days: popup.frequency_days,
        }}
      />
    </>
  );
}
