import { getInquiryImage } from "@/db/queries/inquiries";
import { getAdmin } from "@/lib/auth/admin";

// A customer's inspiration photo. Only a signed-in admin can load it.
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string; imageId: string }> },
) {
  if (!(await getAdmin())) return new Response("Not found", { status: 404 });
  const { id, imageId } = await params;
  const image = /^\d{1,9}$/.test(id) && /^\d{1,9}$/.test(imageId)
    ? await getInquiryImage(Number(id), Number(imageId))
    : null;
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image.data), {
    headers: {
      "Content-Type": image.content_type,
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
