"use server";

import { redirect } from "next/navigation";
import { dbConfigured } from "@/db";
import { createFirstAdmin, findAdminByEmail } from "@/db/queries/admins";
import { endAdminSession, startAdminSession } from "@/lib/auth/admin";
import { dummyHash, hashPassword, safeEqual, verifyPassword } from "@/lib/crypto";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  type ActionState,
  adminPasswordSchema,
  emailSchema,
  firstError,
  nameSchema,
  str,
} from "@/lib/validate";

const NO_DB = "The database isn't connected yet. Add DATABASE_URL and redeploy.";

export async function signInAdmin(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!dbConfigured()) return { error: NO_DB };
  const email = str(fd, "email").trim().toLowerCase();
  const password = str(fd, "password");

  // Counted before the password is checked, so guessing is slow from one
  // connection and against one account.
  const allowed =
    (await rateLimit("admin-login-ip", await clientIp(), 10, 900)) &&
    (await rateLimit("admin-login-email", email, 10, 900));
  if (!allowed) return { error: "Too many attempts. Try again in 15 minutes." };

  const admin = await findAdminByEmail(email);
  const ok = await verifyPassword(password, admin?.password_hash ?? (await dummyHash()));
  if (!admin || !ok) return { error: "Wrong email or password." };

  await startAdminSession(admin.id);
  redirect("/admin");
}

// Creates the first admin from the one-time setup link. Refuses once any admin exists.
export async function setupFirstAdmin(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!dbConfigured()) return { error: NO_DB };
  const expected = process.env.ADMIN_SETUP_CODE ?? "";
  if (expected.length < 16) {
    return { error: "ADMIN_SETUP_CODE isn't set (or is shorter than 16 characters)." };
  }
  if (!(await rateLimit("admin-setup-ip", await clientIp(), 10, 900))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }
  if (!safeEqual(str(fd, "code"), expected)) return { error: "That setup link isn't valid." };

  const name = nameSchema.safeParse(str(fd, "name"));
  if (!name.success) return { error: firstError(name.error) };
  const email = emailSchema.safeParse(str(fd, "email"));
  if (!email.success) return { error: firstError(email.error) };
  const password = adminPasswordSchema.safeParse(str(fd, "password"));
  if (!password.success) return { error: firstError(password.error) };
  if (password.data !== str(fd, "confirm")) return { error: "The two passwords don't match." };

  const id = await createFirstAdmin(email.data, name.data, await hashPassword(password.data));
  if (!id) return { error: "Setup was already completed. Sign in instead." };

  await startAdminSession(id);
  redirect("/admin");
}

export async function signOutAdmin(): Promise<void> {
  await endAdminSession();
  redirect("/admin/sign-in");
}
