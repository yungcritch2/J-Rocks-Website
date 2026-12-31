import { headers } from "next/headers";
import { db } from "@/db";
import { sha256 } from "@/lib/crypto";

// Fixed-window limits counted in Postgres (the app runs as many short-lived
// copies, so memory can't hold the count). The key is hashed: no IP address or
// email is ever stored next to a count.
export async function rateLimit(
  name: string,
  id: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const sql = db();
  const key = sha256(`${name}:${id}`);
  const rows = await sql<{ count: number }[]>`
    insert into rate_limits (key_hash, window_start, count)
    values (
      ${key},
      to_timestamp(floor(extract(epoch from now()) / ${windowSeconds}::int) * ${windowSeconds}::int),
      1
    )
    on conflict (key_hash, window_start) do update set count = rate_limits.count + 1
    returning count
  `;
  if (Math.random() < 0.02) {
    sql`delete from rate_limits where window_start < now() - interval '2 days'`.catch(() => {});
  }
  return (rows[0]?.count ?? 1) <= limit;
}

export function ipFromHeaders(h: Headers): string {
  return (
    h.get("x-real-ip")?.trim() ||
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export async function clientIp(): Promise<string> {
  return ipFromHeaders(await headers());
}

// For POST route handlers: a browser on another site can't post here.
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true; // non-browser clients send none; cookies are SameSite=Lax anyway
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
