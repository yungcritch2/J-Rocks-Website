import { db } from "@/db";

export type AdminRecord = {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  created_at: Date;
};

export async function findAdminByEmail(email: string): Promise<AdminRecord | null> {
  const rows = await db()<AdminRecord[]>`select * from admins where email = ${email}`;
  return rows[0] ?? null;
}

export async function findAdminById(id: number): Promise<AdminRecord | null> {
  const rows = await db()<AdminRecord[]>`select * from admins where id = ${id}`;
  return rows[0] ?? null;
}

export async function countAdmins(): Promise<number> {
  const rows = await db()<{ n: number }[]>`select count(*)::int as n from admins`;
  return rows[0].n;
}

export async function listAdmins() {
  return db()<Pick<AdminRecord, "id" | "email" | "name" | "created_at">[]>`
    select id, email, name, created_at from admins order by id
  `;
}

// The very first account. Does nothing (returns null) if any admin already exists,
// so the setup link can never be used twice.
export async function createFirstAdmin(email: string, name: string, passwordHash: string) {
  const rows = await db()<{ id: number }[]>`
    insert into admins (email, name, password_hash)
    select ${email}, ${name}, ${passwordHash}
    where not exists (select 1 from admins)
    returning id
  `;
  return rows[0]?.id ?? null;
}

export async function createAdmin(email: string, name: string, passwordHash: string) {
  const rows = await db()<{ id: number }[]>`
    insert into admins (email, name, password_hash)
    values (${email}, ${name}, ${passwordHash})
    on conflict (email) do nothing
    returning id
  `;
  return rows[0]?.id ?? null;
}

export async function setAdminPassword(id: number, passwordHash: string) {
  await db()`update admins set password_hash = ${passwordHash} where id = ${id}`;
}

export async function deleteAdmin(id: number) {
  await db()`delete from admins where id = ${id}`;
}
