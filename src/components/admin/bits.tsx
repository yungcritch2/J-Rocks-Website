import Link from "next/link";
import { type InquiryStatus, statusLabels } from "@/lib/inquiry-options";

export function PageTitle({ title, hint, children }: { title: string; hint?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
      <div>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">{title}</h1>
        {hint && <p className="text-sm font-light text-gray-warm mt-1">{hint}</p>}
      </div>
      {children && <div className="flex flex-wrap items-center gap-3">{children}</div>}
    </div>
  );
}

const statusTone: Record<InquiryStatus, string> = {
  new: "bg-amber-50 text-amber-900 border-amber-200",
  contacted: "bg-sky-50 text-sky-900 border-sky-200",
  in_progress: "bg-violet-50 text-violet-900 border-violet-200",
  completed: "bg-emerald-50 text-emerald-900 border-emerald-200",
  archived: "bg-gray-50 text-gray-600 border-gray-200",
};

export function StatusChip({ status, label }: { status: InquiryStatus; label?: string }) {
  return (
    <span className={`inline-block text-[11px] tracking-wider uppercase border rounded-full px-2.5 py-1 whitespace-nowrap ${statusTone[status]}`}>
      {label ?? statusLabels[status]}
    </span>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white border border-dashed border-gray-200 rounded-sm px-6 py-12 text-center text-sm font-light text-gray-warm">
      {children}
    </div>
  );
}

// Previous / next links for lists that can grow.
export function Pager({
  page,
  total,
  pageSize,
  hrefFor,
}: {
  page: number;
  total: number;
  pageSize: number;
  hrefFor: (page: number) => string;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) return null;
  const link = "text-xs font-light tracking-wider uppercase text-charcoal hover:text-gold";
  return (
    <div className="flex items-center justify-between mt-6 text-sm font-light text-gray-warm">
      {page > 1 ? <Link href={hrefFor(page - 1)} className={link}>Previous</Link> : <span />}
      <span>Page {page} of {pages}</span>
      {page < pages ? <Link href={hrefFor(page + 1)} className={link}>Next</Link> : <span />}
    </div>
  );
}

export function pageFrom(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : 1;
}
