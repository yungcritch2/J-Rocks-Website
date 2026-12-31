import { listContacts } from "@/db/queries/customers";
import { allInquiriesForExport } from "@/db/queries/inquiries";
import { listSubscribers } from "@/db/queries/popups";
import { getAdmin } from "@/lib/auth/admin";
import { budgets, labelFor, pieceTypes, statusLabels, timelines } from "@/lib/inquiry-options";

// A cell that starts with = + - or @ would run as a formula in Excel: neutralise it.
function cell(value: unknown): string {
  let s = value instanceof Date ? value.toISOString() : String(value ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

function csv(header: string[], rows: unknown[][]): string {
  return [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

// Download buttons in the admin: customers, subscribers or inquiries as a spreadsheet file.
export async function GET(_req: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await getAdmin())) return new Response("Not found", { status: 404 });
  const { kind } = await params;

  let body: string;
  if (kind === "customers") {
    const { rows } = await listContacts({ page: 1, limit: 5000 });
    body = csv(
      ["Name", "Email", "Phone", "Has account", "Joined", "Inquiries", "Last inquiry"],
      rows.map((r) => [r.name, r.email, r.phone, r.customer_id ? "yes" : "no", r.joined_at, r.inquiry_count, r.last_inquiry_at]),
    );
  } else if (kind === "subscribers") {
    const { rows } = await listSubscribers(1, 5000);
    body = csv(["Email", "Pop-up", "Signed up"], rows.map((r) => [r.email, r.popup_name, r.created_at]));
  } else if (kind === "inquiries") {
    const rows = await allInquiriesForExport();
    body = csv(
      ["Reference", "Received", "Status", "Name", "Email", "Phone", "Piece", "Budget", "Timeline", "Message", "Notes"],
      rows.map((r) => [
        r.ref, r.created_at, statusLabels[r.status], r.name, r.email, r.phone,
        labelFor(pieceTypes, r.piece_type), labelFor(budgets, r.budget), labelFor(timelines, r.timeline),
        r.message, r.admin_notes,
      ]),
    );
  } else {
    return new Response("Not found", { status: 404 });
  }

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="jrocks-${kind}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
