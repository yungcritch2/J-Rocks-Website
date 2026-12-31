import { cardClass } from "@/components/ui/styles";

// The centered card used by every sign-in, sign-up and reset page.
export default function AuthCard({
  eyebrow,
  title,
  intro,
  children,
  footer,
}: {
  eyebrow: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-md mx-auto">
      <div className={`${cardClass} p-8 sm:p-10`}>
        <span className="text-xs font-light tracking-[0.4em] uppercase text-gold mb-3 block">
          {eyebrow}
        </span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mb-2">{title}</h1>
        {intro && <p className="text-sm font-light text-gray-warm mb-8">{intro}</p>}
        {!intro && <div className="mb-8" />}
        {children}
      </div>
      {footer && <div className="text-center text-sm font-light text-gray-warm mt-6">{footer}</div>}
    </div>
  );
}
