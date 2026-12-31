import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(254)
  .regex(/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, "Enter a valid email address.");

export const nameSchema = z.string().trim().min(1, "Enter your name.").max(120);
export const phoneSchema = z.string().trim().max(40);

export const customerPasswordSchema = z
  .string()
  .min(8, "Use at least 8 characters for the password.")
  .max(200);

export const adminPasswordSchema = z
  .string()
  .min(10, "Use at least 10 characters for the password.")
  .max(200);

export function firstError(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Please check the form and try again.";
}

export function str(fd: FormData, key: string): string {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
}

// What every form action returns, shown in place by the form.
export type ActionState = { ok?: boolean; error?: string; message?: string };
