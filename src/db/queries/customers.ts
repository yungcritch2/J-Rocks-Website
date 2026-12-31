import { db, likePattern } from "@/db";

export type CustomerRecord = {
  id: number;
  email: string;
  name: string;
  phone: string;
  password_hash: string;
  created_at: Date;
};

export async function findCustomerByEmail(email: string): Promise<CustomerRecord | null> {
  const rows = await db()<CustomerRecord[]>`select * from customers where email = ${email}`;
  return rows[0] ?? null;
}

export async function findCustomerById(id: number): Promise<CustomerRecord | null> {
  const rows = await db()<CustomerRecord[]>`select * from customers where id = ${id}`;
  return rows[0] ?? null;
}

// Returns null when the email already has an account.
export async function createCustomer(input: {
  email: string;
  name: string;
  phone: string;
  passwordHash: string;
}): Promise<number | null> {
  const rows = await db()<{ id: number }[]>`
    insert into customers (email, name, phone, password_hash)
    values (${input.email}, ${input.name}, ${input.phone}, ${input.passwordHash})
    on conflict (email) do nothing
    returning id
  `;
  return rows[0]?.id ?? null;
}

export async function updateCustomerProfile(id: number, name: string, phone: string) {
  await db()`update customers set name = ${name}, phone = ${phone} where id = ${id}`;
}

export async function setCustomerPassword(id: number, passwordHash: string) {
  await db()`update customers set password_hash = ${passwordHash} where id = ${id}`;
}

export async function deleteCustomer(id: number) {
  await db()`delete from customers where id = ${id}`;
}

export async function countCustomers(): Promise<number> {
  const rows = await db()<{ n: number }[]>`select count(*)::int as n from customers`;
  return rows[0].n;
}

// One row per person: everyone with an account plus everyone who sent an
// inquiry without one, matched by email.
export type Contact = {
  email: string;
  name: string;
  phone: string;
  customer_id: number | null;
  joined_at: Date | null;
  inquiry_count: number;
  last_inquiry_at: Date | null;
};

export const CONTACT_PAGE_SIZE = 25;

export async function listContacts(opts: { q?: string; page: number; limit?: number }) {
  const sql = db();
  const pattern = opts.q ? likePattern(opts.q) : null;
  const limit = opts.limit ?? CONTACT_PAGE_SIZE;
  const offset = (opts.page - 1) * limit;
  const contacts = sql`
    select
      coalesce(c.email, i.email) as email,
      coalesce(c.name, i.name) as name,
      coalesce(nullif(c.phone, ''), i.phone, '') as phone,
      c.id as customer_id,
      c.created_at as joined_at,
      coalesce(i.inquiry_count, 0) as inquiry_count,
      i.last_inquiry_at
    from customers c
    full outer join (
      select
        email,
        (array_agg(name order by created_at desc))[1] as name,
        (array_agg(phone order by created_at desc))[1] as phone,
        count(*)::int as inquiry_count,
        max(created_at) as last_inquiry_at
      from inquiries group by email
    ) i on i.email = c.email
  `;
  const where = sql`
    ${pattern}::text is null or t.name ilike ${pattern} or t.email ilike ${pattern} or t.phone ilike ${pattern}
  `;
  const [rows, total] = await Promise.all([
    sql<Contact[]>`
      select * from (${contacts}) t
      where ${where}
      order by greatest(coalesce(t.joined_at, 'epoch'), coalesce(t.last_inquiry_at, 'epoch')) desc
      limit ${limit} offset ${offset}
    `,
    sql<{ n: number }[]>`select count(*)::int as n from (${contacts}) t where ${where}`,
  ]);
  return { rows, total: total[0].n };
}
