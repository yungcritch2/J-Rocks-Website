// Business details in ONE place. Change them here and emails, the admin and the
// account pages follow.
export const siteConfig = {
  name: "J Rock's Custom Jewelry",
  shortName: "J Rock's",
  contactEmail: "jrocks.custom@gmail.com",
  // Dates in the admin and emails are shown in this time zone.
  timeZone: "America/New_York",
};

// The public address of the site, for links inside emails.
export function siteUrl(): string {
  const fromEnv =
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return fromEnv.replace(/\/+$/, "");
}
