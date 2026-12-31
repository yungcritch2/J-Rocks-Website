import { db, likePattern } from "@/db";
import type { InquiryStatus } from "@/lib/inquiry-options";

export type Inquiry = {
  id: number;
  ref: string;
  customer_id: number | null;
  name: string;
  email: string;
  phone: string;
  piece_type: string;
  budget: string;
  timeline: string;
  message: string;
  status: InquiryStatus;
  admin_notes: string;
  created_at: Date;
  updated_at: Date;
};

export type InquiryRow = Inquiry & { image_count: number };

export type NewInquiry = Pick<
  Inquiry,
  "customer_id" | "name" | "email" | "phone" | "piece_type" | "budget" | "timeline" | "message"
>;

// Reference a customer can read out on the phone: no 0/O or 1/I.
const REF_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
function newRef(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(6));
  return "JR-" + Array.from(bytes, (b) => REF_CHARS[b % REF_CHARS.length]).join("");
}

export async function createInquiry(input: NewInquiry): Promise<{ id: number; ref: string }> {
  const sql = db();
  for (let attempt = 0; ; attempt++) {
    try {
      const rows = await sql<{ id: number; ref: string }[]>`
        insert into inquiries (ref, customer_id, name, email, phone, piece_type, budget, timeline, message)
        values (${newRef()}, ${input.customer_id}, ${input.name}, ${input.email}, ${input.phone},
                ${input.piece_type}, ${input.budget}, ${input.timeline}, ${input.message})
        returning id, ref
      `;
      return rows[0];
    } catch (err) {
      const duplicateRef = (err as { code?: string }).code === "23505";
      if (!duplicateRef || attempt >= 3) throw err;
    }
  }
}

export async function addInquiryImage(inquiryId: number, contentType: string, data: Buffer) {
  await db()`
    insert into inquiry_images (inquiry_id, content_type, size_bytes, data)
    values (${inquiryId}, ${contentType}, ${data.length}, ${data})
  `;
}

export const PAGE_SIZE = 25;

export async function listInquiries(opts: { status?: string; q?: string; page: number }) {
  const sql = db();
  const status = opts.status || null;
  const pattern = opts.q ? likePattern(opts.q) : null;
  const offset = (opts.page - 1) * PAGE_SIZE;
  const where = sql`
    (${status}::text is null or i.status = ${status})
    and (${pattern}::text is null or i.name ilike ${pattern} or i.email ilike ${pattern}
         or i.phone ilike ${pattern} or i.ref ilike ${pattern} or i.message ilike ${pattern})
  `;
  const [rows, total] = await Promise.all([
    sql<InquiryRow[]>`
      select i.*, (select count(*)::int from inquiry_images m where m.inquiry_id = i.id) as image_count
      from inquiries i
      where ${where}
      order by i.created_at desc
      limit ${PAGE_SIZE} offset ${offset}
    `,
    sql<{ n: number }[]>`select count(*)::int as n from inquiries i where ${where}`,
  ]);
  return { rows, total: total[0].n };
}

export async function getInquiry(id: number): Promise<Inquiry | null> {
  const rows = await db()<Inquiry[]>`select * from inquiries where id = ${id}`;
  return rows[0] ?? null;
}

export async function listInquiryImages(inquiryId: number) {
  return db()<{ id: number; size_bytes: number }[]>`
    select id, size_bytes from inquiry_images where inquiry_id = ${inquiryId} order by id
  `;
}

export async function getInquiryImage(inquiryId: number, imageId: number) {
  const rows = await db()<{ content_type: string; data: Buffer }[]>`
    select content_type, data from inquiry_images where id = ${imageId} and inquiry_id = ${inquiryId}
  `;
  return rows[0] ?? null;
}

export async function updateInquiry(id: number, status: InquiryStatus, notes: string) {
  await db()`
    update inquiries set status = ${status}, admin_notes = ${notes}, updated_at = now()
    where id = ${id}
  `;
}

export async function deleteInquiry(id: number) {
  await db()`delete from inquiries where id = ${id}`;
}

export async function statusCounts(): Promise<Record<string, number>> {
  const rows = await db()<{ status: string; n: number }[]>`
    select status, count(*)::int as n from inquiries group by status
  `;
  return Object.fromEntries(rows.map((r) => [r.status, r.n]));
}

export async function listInquiriesForCustomer(customerId: number) {
  return db()<Pick<Inquiry, "id" | "ref" | "piece_type" | "status" | "message" | "created_at">[]>`
    select id, ref, piece_type, status, message, created_at
    from inquiries where customer_id = ${customerId}
    order by created_at desc limit 100
  `;
}

export async function allInquiriesForExport() {
  return db()<Inquiry[]>`select * from inquiries order by created_at desc limit 5000`;
}
