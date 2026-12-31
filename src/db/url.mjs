// Finds the Postgres connection string. DATABASE_URL is the normal name, but hosts such as
// Vercel can save it as POSTGRES_URL or with a prefix (STORAGE_DATABASE_URL, STORAGE_POSTGRES_URL).
// Used by the site (src/db/index.ts) and by scripts/migrate.mjs, so both pick the same database.

/**
 * @param {Record<string, string | undefined>} [env]
 * @returns {{ name: string, url: string } | null}
 */
export function findDatabaseUrl(env = process.env) {
  const prefixed = Object.keys(env)
    .filter((k) => /_(DATABASE|POSTGRES)_URL$/.test(k))
    .sort();
  for (const name of ["DATABASE_URL", "POSTGRES_URL", ...prefixed]) {
    const url = env[name]?.trim();
    if (url && /^postgres(ql)?:\/\//.test(url)) return { name, url };
  }
  return null;
}
