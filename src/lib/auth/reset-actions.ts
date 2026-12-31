"use server";

import { db, dbConfigured } from "@/db";
import { hashPassword, newToken, sha256 } from "@/lib/crypto";
import { emailConfigured, sendPasswordReset } from "@/lib/email";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { siteConfig, siteUrl } from "@/lib/site-config";
import {
  type ActionState,
  adminPasswordSchema,
  customerPasswordSchema,
  emailSchema,
  firstError,
  str,
} from "@/lib/validate";

type Kind = "admin" | "customer";

// "Forgot your password": emails a link that works once, for one hour.
// The answer is the same whether or not the email has an account.
export async function requestPasswordReset(
  kind: Kind,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  if (kind !== "admin" && kind !== "customer") return { error: "Something went wrong." };
  if (!dbConfigured() || !emailConfigured()) {
    return {
      error: `Password reset by email isn't set up yet. Please contact ${siteConfig.contactEmail}.`,
    };
  }
  const email = emailSchema.safeParse(str(fd, "email"));
  if (!email.success) return { error: firstError(email.error) };

  if (!(await rateLimit("reset-ip", await clientIp(), 5, 3600))) {
    return { error: "Too many requests. Please try again in an hour." };
  }
  const done: ActionState = {
    ok: true,
    message: "If that email has an account, a reset link is on its way. It works for one hour.",
  };
  if (!(await rateLimit("reset-email", `${kind}:${email.data}`, 3, 3600))) return done;

  const sql = db();
  const rows =
    kind === "admin"
      ? await sql<{ id: number }[]>`select id from admins where email = ${email.data}`
      : await sql<{ id: number }[]>`select id from customers where email = ${email.data}`;
  if (!rows[0]) return done;

  const token = newToken();
  await sql`
    insert into password_resets (token_hash, kind, subject_id, expires_at)
    values (${sha256(token)}, ${kind}, ${rows[0].id}, now() + interval '1 hour')
  `;
  const base = kind === "admin" ? "/admin" : "/account";
  await sendPasswordReset(email.data, `${siteUrl()}${base}/reset?token=${token}`);
  return done;
}

export async function resetPassword(
  kind: Kind,
  _prev: ActionState,
  fd: FormData,
): Promise<ActionState> {
  if (kind !== "admin" && kind !== "customer") return { error: "Something went wrong." };
  if (!dbConfigured()) return { error: "The database isn't connected yet." };

  const password = (kind === "admin" ? adminPasswordSchema : customerPasswordSchema).safeParse(
    str(fd, "password"),
  );
  if (!password.success) return { error: firstError(password.error) };
  if (password.data !== str(fd, "confirm")) return { error: "The two passwords don't match." };

  if (!(await rateLimit("reset-use-ip", await clientIp(), 10, 3600))) {
    return { error: "Too many attempts. Please try again in an hour." };
  }

  const sql = db();
  // Claiming the token and marking it used is one statement, so it can't be used twice.
  const claimed = await sql<{ subject_id: number }[]>`
    update password_resets set used_at = now()
    where token_hash = ${sha256(str(fd, "token"))} and kind = ${kind}
      and used_at is null and expires_at > now()
    returning subject_id
  `;
  if (!claimed[0]) return { error: "This link has expired or was already used. Ask for a new one." };

  const hash = await hashPassword(password.data);
  const id = claimed[0].subject_id;
  if (kind === "admin") {
    await sql`update admins set password_hash = ${hash} where id = ${id}`;
    await sql`delete from admin_sessions where admin_id = ${id}`;
  } else {
    await sql`update customers set password_hash = ${hash} where id = ${id}`;
    await sql`delete from customer_sessions where customer_id = ${id}`;
  }
  return { ok: true, message: "Password updated. You can sign in now." };
}
