import postgres from "postgres";
import { findDatabaseUrl } from "./url.mjs";

// The one database connection. Kept on globalThis so dev reloads and warm
// serverless copies reuse it instead of opening a new one each time.
const holder = globalThis as unknown as { __jrSql?: ReturnType<typeof postgres> };

export function dbConfigured(): boolean {
  return findDatabaseUrl() !== null;
}

export function db() {
  const url = findDatabaseUrl()?.url;
  if (!url) throw new Error("DATABASE_URL is not set");
  holder.__jrSql ??= postgres(url, {
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
    prepare: false, // works with pooled connection strings (Neon, Supabase)
    onnotice: () => {},
  });
  return holder.__jrSql;
}

// Turns what someone typed in a search box into a safe ILIKE pattern.
export function likePattern(q: string): string {
  return `%${q.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;
}
