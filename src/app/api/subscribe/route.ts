import { dbConfigured } from "@/db";
import { addSubscriber } from "@/db/queries/popups";
import { ipFromHeaders, rateLimit, sameOrigin } from "@/lib/rate-limit";
import { emailSchema } from "@/lib/validate";

// A pop-up's email box posts here.
export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Request refused." }, { status: 403 });
  if (!dbConfigured()) return Response.json({ error: "Not available yet." }, { status: 503 });

  let body: { email?: unknown; popupId?: unknown; company?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Please try again." }, { status: 400 });
  }
  if (body.company) return Response.json({ ok: true }); // hidden field: a bot

  const email = emailSchema.safeParse(body.email);
  if (!email.success) {
    return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  if (!(await rateLimit("subscribe", ipFromHeaders(req.headers), 10, 3600))) {
    return Response.json({ error: "Too many tries. Please come back later." }, { status: 429 });
  }
  const popupId = Number.isInteger(body.popupId) ? (body.popupId as number) : null;
  // Same answer whether the email is new or already on the list.
  await addSubscriber(email.data, popupId);
  return Response.json({ ok: true });
}
