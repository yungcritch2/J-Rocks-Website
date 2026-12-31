"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createAdmin,
  deleteAdmin,
  findAdminById,
  setAdminPassword,
} from "@/db/queries/admins";
import { deleteCustomer } from "@/db/queries/customers";
import { deleteInquiry, updateInquiry } from "@/db/queries/inquiries";
import {
  type PopupInput,
  createPopup,
  deletePopup,
  deleteSubscriber,
  setPopupEnabled,
  updatePopup,
} from "@/db/queries/popups";
import { endOtherAdminSessions, requireAdmin } from "@/lib/auth/admin";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { statuses } from "@/lib/inquiry-options";
import {
  type ActionState,
  adminPasswordSchema,
  emailSchema,
  firstError,
  nameSchema,
  str,
} from "@/lib/validate";

// Every action here starts with requireAdmin(): nothing runs for a signed-out visitor.

// --- Inquiries ---

export async function saveInquiry(id: number, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const status = z.enum(statuses).safeParse(str(fd, "status"));
  if (!status.success) return { error: "Choose a status from the list." };
  const notes = str(fd, "notes").trim();
  if (notes.length > 5000) return { error: "Notes are limited to 5,000 characters." };
  await updateInquiry(id, status.data, notes);
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Saved." };
}

export async function removeInquiry(id: number): Promise<void> {
  await requireAdmin();
  await deleteInquiry(id);
  revalidatePath("/admin", "layout");
  redirect("/admin/inquiries");
}

// --- Customers and subscribers ---

export async function removeCustomer(id: number): Promise<void> {
  await requireAdmin();
  await deleteCustomer(id); // their inquiries stay, no longer linked to an account
  revalidatePath("/admin/customers");
}

export async function removeSubscriber(id: number): Promise<void> {
  await requireAdmin();
  await deleteSubscriber(id);
  revalidatePath("/admin/subscribers");
}

// --- Pop-ups ---

// A pop-up button may only go to a page on this site or an https address.
const hrefSchema = z
  .string()
  .trim()
  .max(300)
  .refine(
    (v) => v === "" || (v.startsWith("/") && !v.startsWith("//")) || /^https:\/\/[^\s]+$/.test(v),
    "The button link must start with / (a page on this site) or https://",
  );

const popupSchema = z.object({
  name: z.string().trim().min(1, "Give the pop-up a name (only you see it).").max(80),
  kind: z.enum(["signup", "announcement"]),
  enabled: z.boolean(),
  eyebrow: z.string().trim().max(60),
  title: z.string().trim().min(1, "The pop-up needs a headline.").max(120),
  body: z.string().trim().max(600),
  button_label: z.string().trim().max(40),
  button_href: hrefSchema,
  success_message: z.string().trim().max(200),
  pages: z.enum(["all", "home"]),
  delay_seconds: z.coerce.number().int().min(0, "Delay can't be negative.").max(120, "Delay is at most 120 seconds."),
  frequency_days: z.coerce.number().int().min(0).max(365, "Show-again is at most 365 days."),
});

export async function savePopup(id: number | null, _prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = popupSchema.safeParse({
    name: str(fd, "name"),
    kind: str(fd, "kind"),
    enabled: fd.get("enabled") === "on",
    eyebrow: str(fd, "eyebrow"),
    title: str(fd, "title"),
    body: str(fd, "body"),
    button_label: str(fd, "button_label"),
    button_href: str(fd, "button_href"),
    success_message: str(fd, "success_message"),
    pages: str(fd, "pages"),
    delay_seconds: str(fd, "delay_seconds") || "0",
    frequency_days: str(fd, "frequency_days") || "0",
  });
  if (!parsed.success) return { error: firstError(parsed.error) };
  const p: PopupInput = parsed.data;
  if (p.kind === "signup") {
    p.button_label ||= "Sign up";
    p.success_message ||= "Thank you. You're on the list.";
    p.button_href = "";
  } else if (p.button_label && !p.button_href) {
    return { error: "Add a link for the button, or leave the button text empty." };
  }

  if (id === null) {
    await createPopup(p);
    revalidatePath("/admin/popups");
    redirect("/admin/popups");
  }
  await updatePopup(id, p);
  revalidatePath("/admin/popups");
  return { ok: true, message: "Saved. The site shows the change right away." };
}

export async function togglePopup(id: number, enabled: boolean): Promise<void> {
  await requireAdmin();
  await setPopupEnabled(id, enabled);
  revalidatePath("/admin/popups");
}

export async function removePopup(id: number): Promise<void> {
  await requireAdmin();
  await deletePopup(id);
  revalidatePath("/admin/popups");
  redirect("/admin/popups");
}

// --- Settings ---

export async function changeAdminPassword(_prev: ActionState, fd: FormData): Promise<ActionState> {
  const me = await requireAdmin();
  const record = await findAdminById(me.id);
  if (!record || !(await verifyPassword(str(fd, "current"), record.password_hash))) {
    return { error: "Your current password isn't right." };
  }
  const next = adminPasswordSchema.safeParse(str(fd, "password"));
  if (!next.success) return { error: firstError(next.error) };
  if (next.data !== str(fd, "confirm")) return { error: "The two new passwords don't match." };
  await setAdminPassword(me.id, await hashPassword(next.data));
  await endOtherAdminSessions(me.id);
  return { ok: true, message: "Password changed. Other devices were signed out." };
}

export async function addAdmin(_prev: ActionState, fd: FormData): Promise<ActionState> {
  await requireAdmin();
  const name = nameSchema.safeParse(str(fd, "name"));
  if (!name.success) return { error: "Enter their name." };
  const email = emailSchema.safeParse(str(fd, "email"));
  if (!email.success) return { error: firstError(email.error) };
  const password = adminPasswordSchema.safeParse(str(fd, "password"));
  if (!password.success) return { error: firstError(password.error) };
  const id = await createAdmin(email.data, name.data, await hashPassword(password.data));
  if (!id) return { error: "That email already has admin access." };
  revalidatePath("/admin/settings");
  return { ok: true, message: `${name.data} can now sign in at /admin. Tell them the password privately and have them change it.` };
}

export async function removeAdmin(id: number): Promise<void> {
  const me = await requireAdmin();
  if (id === me.id) return; // you can't remove yourself
  await deleteAdmin(id); // their sessions go with them
  revalidatePath("/admin/settings");
}
