export const INSTAGRAM_URL = "https://www.instagram.com/jrocks.jewelry/";
export const INSTAGRAM_HANDLE = "@jrocks.jewelry";

interface InstagramLinkProps {
  /** "dark" for dark backgrounds (footer), "light" for light backgrounds (contact page). */
  tone?: "dark" | "light";
}

export function InstagramIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export default function InstagramLink({ tone = "light" }: InstagramLinkProps) {
  const styles =
    tone === "dark"
      ? {
          circle: "border-gold-light/40 text-gold-light group-hover:bg-gold-light group-hover:text-charcoal",
          text: "text-gray-300 group-hover:text-gold-light",
        }
      : {
          circle: "border-gold/40 text-gold group-hover:bg-gold group-hover:text-white",
          text: "text-charcoal group-hover:text-gold",
        };

  return (
    <a
      href={INSTAGRAM_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`J Rock's on Instagram (${INSTAGRAM_HANDLE}), opens in a new tab`}
      className="group inline-flex items-center gap-3"
    >
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-all duration-300 group-hover:scale-105 ${styles.circle}`}
      >
        <InstagramIcon className="h-[18px] w-[18px]" />
      </span>
      <span className={`text-sm font-light tracking-wide transition-colors duration-300 ${styles.text}`}>
        {INSTAGRAM_HANDLE}
      </span>
    </a>
  );
}
