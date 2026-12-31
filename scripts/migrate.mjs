// Runs every .sql file in migrations/ that hasn't run yet, in name order.
// Runs before every build (see package.json), so a deploy sets the database up by itself.
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import postgres from "postgres";
import { findDatabaseUrl } from "../src/db/url.mjs";

const found = findDatabaseUrl();
if (!found) {
  console.warn("[migrate] DATABASE_URL is not set: skipping. The public pages still build; the form, accounts and /admin need the database.");
  process.exit(0);
}

const { name, url } = found;
console.log(`[migrate] using ${name}`); // the name only, never the value
const dir = join(dirname(fileURLToPath(import.meta.url)), "..", "migrations");
const sql = postgres(url, { max: 1, prepare: false, onnotice: () => {} });

try {
  await sql`create table if not exists _migrations (name text primary key, applied_at timestamptz not null default now())`;
  const done = new Set((await sql`select name from _migrations`).map((r) => r.name));
  const files = readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
  for (const file of files) {
    if (done.has(file)) continue;
    const body = readFileSync(join(dir, file), "utf8");
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx.unsafe("insert into _migrations (name) values ($1)", [file]);
    });
    console.log(`[migrate] applied ${file}`);
  }
  console.log("[migrate] database is up to date");
} catch (err) {
  console.error("[migrate] failed:", err instanceof Error ? err.message : err);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}
