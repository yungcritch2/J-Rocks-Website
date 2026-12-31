import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, dbConfigured } from "@/db";
import { newToken, sha256 } from "@/lib/crypto";

const COOKIE = "jr_session";
const DAYS = 30;

export type Customer = { id: number; email: string; name: string; phone: string };

// Which customer is signed in on this request, or null. The cookie holds a random
// token; only its hash is in the database, so a database leak can't sign anyone in.
export const getCustomer = cache(async (): Promise<Customer | null> => {
  // Read the cookie first: it marks the page as per-visitor, so a build made before the
  // database is connected doesn't freeze these pages as "signed out".
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !dbConfigured()) return null;
  const rows = await db()<Customer[]>`
    select a.id, a.email, a.name, a.phone
    from customer_sessions s join customers a on a.id = s.customer_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now()
  `;
  return rows[0] ?? null;
});

// The account page and its actions start with this.
export async function requireCustomer(): Promise<Customer> {
  const customer = await getCustomer();
  if (!customer) redirect("/account/sign-in");
  return customer;
}

export async function startCustomerSession(customerId: number): Promise<void> {
  const token = newToken();
  const sql = db();
  await sql`
    insert into customer_sessions (token_hash, customer_id, expires_at)
    values (${sha256(token)}, ${customerId}, now() + make_interval(days => ${DAYS}::int))
  `;
  sql`delete from customer_sessions where expires_at < now()`.catch(() => {});
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endCustomerSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && dbConfigured()) {
    await db()`delete from customer_sessions where token_hash = ${sha256(token)}`;
  }
  jar.delete(COOKIE);
}

// After a password change: every other browser is signed out.
export async function endOtherCustomerSessions(customerId: number): Promise<void> {
  const token = (await cookies()).get(COOKIE)?.value;
  await db()`
    delete from customer_sessions
    where customer_id = ${customerId} and token_hash <> ${token ? sha256(token) : ""}
  `;
}
