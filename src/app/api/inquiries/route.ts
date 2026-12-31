import { after } from "next/server";
import { z } from "zod";
import { dbConfigured } from "@/db";
import { addInquiryImage, createInquiry } from "@/db/queries/inquiries";
import { getCustomer } from "@/lib/auth/customer";
import { confirmInquiryToCustomer, notifyOwnerOfInquiry } from "@/lib/email";
import {
  MAX_IMAGE_BYTES,
  MAX_IMAGES,
  budgets,
  pieceTypes,
  timelines,
} from "@/lib/inquiry-options";
import { ipFromHeaders, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { siteConfig } from "@/lib/site-config";
import { emailSchema, firstError, nameSchema, phoneSchema } from "@/lib/validate";

const keysOf = (o: object) => Object.keys(o);

const schema = z.object({
  name: nameSchema,
  email: emailSchema,
  phone: phoneSchema,
  pieceType: z.string().refine((v) => keysOf(pieceTypes).includes(v), "Choose a type of piece."),
  budget: z.string().refine((v) => v === "" || keysOf(budgets).includes(v), "Choose a budget from the list."),
  timeline: z.string().refine((v) => v === "" || keysOf(timelines).includes(v), "Choose a timeline from the list."),
  message: z.string().trim().min(1, "Tell us a little about the piece you have in mind.").max(5000),
});

// The file type is read from the file's first bytes, never from what the browser claims.
function sniffImage(b: Buffer): string | null {
  if (b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b.length > 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (b.length > 12 && b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "image/webp";
  return null;
}

function fail(error: string, status: number) {
  return Response.json({ error }, { status });
}

// The inquiry form posts here. Saves the inquiry (and photos), then emails the
// owner and the customer if email is set up.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return fail("Request refused.", 403);
  if (!dbConfigured()) {
    return fail(`The form isn't connected yet. Please email ${siteConfig.contactEmail}.`, 503);
  }
  if (Number(req.headers.get("content-length") ?? 0) > 6_000_000) {
    return fail("Those photos are too large. Try fewer or smaller ones.", 413);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail("The form couldn't be read. Please try again.", 400);
  }

  // Hidden field real people never fill in. Bots get a normal-looking answer.
  if (form.get("company")) return Response.json({ ok: true, ref: "JR-000000" });

  if (!(await rateLimit("inquiry", ipFromHeaders(req.headers), 5, 3600))) {
    return fail(`Too many inquiries from this connection. Please email ${siteConfig.contactEmail}.`, 429);
  }

  const text = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" ? v : "";
  };
  const parsed = schema.safeParse({
    name: text("name"),
    email: text("email"),
    phone: text("phone"),
    pieceType: text("pieceType"),
    budget: text("budget"),
    timeline: text("timeline"),
    message: text("message"),
  });
  if (!parsed.success) return fail(firstError(parsed.error), 400);

  const files = form.getAll("images").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_IMAGES) return fail(`Please attach at most ${MAX_IMAGES} photos.`, 400);
  const images: { type: string; data: Buffer }[] = [];
  for (const file of files) {
    if (file.size > MAX_IMAGE_BYTES) return fail("One of the photos is too large.", 400);
    const data = Buffer.from(await file.arrayBuffer());
    const type = sniffImage(data);
    if (!type) return fail("Photos must be JPG, PNG or WebP.", 400);
    images.push({ type, data });
  }

  const customer = await getCustomer();
  const v = parsed.data;
  const saved = await createInquiry({
    customer_id: customer?.id ?? null,
    name: v.name,
    email: v.email,
    phone: v.phone,
    piece_type: v.pieceType,
    budget: v.budget,
    timeline: v.timeline,
    message: v.message,
  });

  // The inquiry is already safe. A photo that fails to save must not lose it.
  let imageCount = 0;
  for (const img of images) {
    try {
      await addInquiryImage(saved.id, img.type, img.data);
      imageCount++;
    } catch {
      console.error(`[inquiries] a photo for ${saved.ref} could not be saved`);
    }
  }

  // Emails go out after the answer is sent, so a slow mail service never slows the form.
  after(async () => {
    const mail = {
      id: saved.id,
      ref: saved.ref,
      name: v.name,
      email: v.email,
      phone: v.phone,
      piece_type: v.pieceType,
      budget: v.budget,
      timeline: v.timeline,
      message: v.message,
      imageCount,
    };
    await Promise.allSettled([notifyOwnerOfInquiry(mail), confirmInquiryToCustomer(mail)]);
  });

  return Response.json({ ok: true, ref: saved.ref, signedIn: Boolean(customer) });
}
