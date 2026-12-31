"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { dbConfigured } from "@/db";
import {
  createCustomer,
  findCustomerByEmail,
  findCustomerById,
  setCustomerPassword,
  updateCustomerProfile,
} from "@/db/queries/customers";
import {
  endCustomerSession,
  endOtherCustomerSessions,
  requireCustomer,
  startCustomerSession,
} from "@/lib/auth/customer";
import { dummyHash, hashPassword, verifyPassword } from "@/lib/crypto";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import {
  type ActionState,
  customerPasswordSchema,
  emailSchema,
  firstError,
  nameSchema,
  phoneSchema,
  str,
} from "@/lib/validate";

const NO_DB = "Accounts aren't available yet. Please try again later.";

export async function signUpCustomer(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!dbConfigured()) return { error: NO_DB };
  if (str(fd, "company")) redirect("/"); // hidden field only bots fill in

  const name = nameSchema.safeParse(str(fd, "name"));
  if (!name.success) return { error: firstError(name.error) };
  const email = emailSchema.safeParse(str(fd, "email"));
  if (!email.success) return { error: firstError(email.error) };
  const phone = phoneSchema.safeParse(str(fd, "phone"));
  if (!phone.success) return { error: "That phone number is too long." };
  const password = customerPasswordSchema.safeParse(str(fd, "password"));
  if (!password.success) return { error: firstError(password.error) };
  if (password.data !== str(fd, "confirm")) return { error: "The two passwords don't match." };

  if (!(await rateLimit("signup-ip", await clientIp(), 5, 3600))) {
    return { error: "Too many sign-ups from this connection. Please try again later." };
  }

  const id = await createCustomer({
    email: email.data,
    name: name.data,
    phone: phone.data,
    passwordHash: await hashPassword(password.data),
  });
  if (!id) {
    return { error: "That email already has an account. Sign in, or reset your password if you've forgotten it." };
  }
  await startCustomerSession(id);
  redirect("/account");
}

export async function signInCustomer(_prev: ActionState, fd: FormData): Promise<ActionState> {
  if (!dbConfigured()) return { error: NO_DB };
  const email = str(fd, "email").trim().toLowerCase();

  const allowed =
    (await rateLimit("login-ip", await clientIp(), 15, 900)) &&
    (await rateLimit("login-email", email, 10, 900));
  if (!allowed) return { error: "Too many attempts. Try again in 15 minutes." };

  const customer = await findCustomerByEmail(email);
  const ok = await verifyPassword(str(fd, "password"), customer?.password_hash ?? (await dummyHash()));
  if (!customer || !ok) return { error: "Wrong email or password." };

  await startCustomerSession(customer.id);
  redirect("/account");
}

export async function signOutCustomer(): Promise<void> {
  await endCustomerSession();
  redirect("/");
}

export async function updateProfile(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireCustomer();
  const name = nameSchema.safeParse(str(fd, "name"));
  if (!name.success) return { error: firstError(name.error) };
  const phone = phoneSchema.safeParse(str(fd, "phone"));
  if (!phone.success) return { error: "That phone number is too long." };
  await updateCustomerProfile(me.id, name.data, phone.data);
  revalidatePath("/account");
  return { ok: true, message: "Saved." };
}

export async function changeCustomerPassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireCustomer();
  const record = await findCustomerById(me.id);
  if (!record || !(await verifyPassword(str(fd, "current"), record.password_hash))) {
    return { error: "Your current password isn't right." };
  }
  const next = customerPasswordSchema.safeParse(str(fd, "password"));
  if (!next.success) return { error: firstError(next.error) };
  if (next.data !== str(fd, "confirm")) return { error: "The two new passwords don't match." };
  await setCustomerPassword(me.id, await hashPassword(next.data));
  await endOtherCustomerSessions(me.id);
  return { ok: true, message: "Password changed." };
}
