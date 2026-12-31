import { dbConfigured } from "@/db";
import { activePopups } from "@/db/queries/popups";

// The site asks this on each page load: which pop-ups are switched on.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  if (!dbConfigured()) return Response.json({ popups: [] }, { headers });
  try {
    return Response.json({ popups: await activePopups() }, { headers });
  } catch {
    return Response.json({ popups: [] }, { headers });
  }
}
