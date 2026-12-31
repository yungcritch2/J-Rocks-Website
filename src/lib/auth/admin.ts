import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db, dbConfigured } from "@/db";
import { newToken, sha256 } from "@/lib/crypto";

const COOKIE = "jr_admin";
const DAYS = 14;

export type Admin = { id: number; email: string; name: string };

// Who is signed in to /admin on this request, or null. The cookie holds a random
// token; only its hash is in the database, so a database leak can't sign anyone in.
export const getAdmin = cache(async (): Promise<Admin | null> => {
  // Read the cookie first: it marks the page as per-visitor, so a build made before the
  // database is connected doesn't freeze these pages as "signed out".
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token || !dbConfigured()) return null;
  const rows = await db()<Admin[]>`
    select a.id, a.email, a.name
    from admin_sessions s join admins a on a.id = s.admin_id
    where s.token_hash = ${sha256(token)} and s.expires_at > now()
  `;
  return rows[0] ?? null;
});

// Every admin page and every admin action starts with this.
export async function requireAdmin(): Promise<Admin> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/sign-in");
  return admin;
}

export async function startAdminSession(adminId: number): Promise<void> {
  const token = newToken();
  const sql = db();
  await sql`
    insert into admin_sessions (token_hash, admin_id, expires_at)
    values (${sha256(token)}, ${adminId}, now() + make_interval(days => ${DAYS}::int))
  `;
  sql`delete from admin_sessions where expires_at < now()`.catch(() => {});
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endAdminSession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token && dbConfigured()) {
    await db()`delete from admin_sessions where token_hash = ${sha256(token)}`;
  }
  jar.delete(COOKIE);
}

// After a password change: every other browser is signed out.
export async function endOtherAdminSessions(adminId: number): Promise<void> {
  const token = (await cookies()).get(COOKIE)?.value;
  await db()`
    delete from admin_sessions
    where admin_id = ${adminId} and token_hash <> ${token ? sha256(token) : ""}
  `;
}
