import { siteConfig } from "@/lib/site-config";

export function fmtDate(d: Date | string | null | undefined): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: siteConfig.timeZone,
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(d));
}

export function fmtDateTime(d: Date | string | null | undefined): string {
  if (!d) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: siteConfig.timeZone,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(d));
}
