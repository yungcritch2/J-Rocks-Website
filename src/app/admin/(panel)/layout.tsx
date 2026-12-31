import Link from "next/link";
import AdminNav from "@/components/admin/AdminNav";
import { statusCounts } from "@/db/queries/inquiries";
import { requireAdmin } from "@/lib/auth/admin";
import { signOutAdmin } from "../auth-actions";

// The frame around every admin screen. requireAdmin() sends anyone who isn't
// signed in to the sign-in page before anything is read from the database.
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const admin = await requireAdmin();
  const counts = await statusCounts();
  return (
    <div className="min-h-screen lg:flex">
      <aside className="bg-charcoal text-white lg:w-64 lg:min-h-screen lg:sticky lg:top-0 lg:h-screen flex flex-col px-5 py-5 lg:py-8 gap-5 lg:gap-8">
        <div className="flex items-center justify-between">
          <Link href="/admin" className="block">
            <span className="font-heading text-2xl font-semibold tracking-wide">J Rock&apos;s</span>
            <span className="block text-[11px] font-light tracking-[0.3em] uppercase text-gold-light">Admin</span>
          </Link>
          <Link href="/" className="lg:hidden text-xs font-light tracking-wider uppercase text-gray-400 hover:text-white">
            View site
          </Link>
        </div>
        <AdminNav newInquiries={counts.new ?? 0} />
        <div className="hidden lg:block mt-auto text-sm font-light">
          <Link href="/" className="block text-gray-400 hover:text-white mb-4">View site</Link>
          <p className="text-gray-400 truncate" title={admin.email}>{admin.name || admin.email}</p>
          <form action={signOutAdmin}>
            <button type="submit" className="text-gold-light hover:text-white mt-1">Sign out</button>
          </form>
        </div>
      </aside>
      <div className="flex-1 min-w-0">
        <main className="px-5 sm:px-8 lg:px-12 py-8 lg:py-12 max-w-6xl">{children}</main>
        <form action={signOutAdmin} className="lg:hidden px-5 pb-10">
          <button type="submit" className="text-sm font-light text-gray-warm underline underline-offset-4">
            Sign out ({admin.email})
          </button>
        </form>
      </div>
    </div>
  );
}
