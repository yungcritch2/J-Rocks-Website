import type { Metadata } from "next";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What J Rock's Custom Jewelry collects through this website and how it is used.",
};

// Plain-words summary of what the site actually stores. The owner should read
// it and adjust it to how the business really handles customer details.
const sections: [string, string[]][] = [
  [
    "What we collect",
    [
      "When you send an inquiry: your name, email, phone number if you give one, the details of the piece you describe, and any inspiration photos you attach.",
      "When you create an account: your name, email, phone number if you give one, and a password. The password is stored scrambled (hashed); we cannot read it.",
      "When you leave your email in a sign-up box: that email address.",
    ],
  ],
  [
    "How we use it",
    [
      "To reply to you, quote and make your piece, and keep a record of your order conversation.",
      "To email you about J Rock's if you joined the list. You can ask to be removed at any time.",
      "We do not sell your details or share them for other companies' advertising.",
    ],
  ],
  [
    "Cookies and your browser",
    [
      "If you sign in, one cookie keeps you signed in. We do not use advertising or tracking cookies.",
      "Your browser remembers when you close a pop-up so it doesn't keep reappearing.",
    ],
  ],
  [
    "Who helps us run the site",
    [
      "The website, its database and our email delivery are run for us by hosting and email service providers, who store the information on our behalf. Fonts on this site are loaded from Google Fonts.",
    ],
  ],
  [
    "Your choices",
    [
      `Email ${siteConfig.contactEmail} to see, correct or delete what we hold about you, to close your account, or to leave the email list.`,
    ],
  ],
];

export default function PrivacyPage() {
  return (
    <section className="pt-32 pb-24 px-6">
      <div className="max-w-3xl mx-auto">
        <span className="text-xs font-light tracking-[0.4em] uppercase text-gold mb-4 block">Privacy</span>
        <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-charcoal leading-tight mb-6">
          Your details, handled with care
        </h1>
        <p className="text-base font-light text-gray-warm leading-relaxed mb-12">
          This page explains what {siteConfig.name} collects through this website and what we do with it.
        </p>
        <div className="space-y-10">
          {sections.map(([title, items]) => (
            <div key={title}>
              <h2 className="font-heading text-2xl font-semibold text-charcoal mb-3">{title}</h2>
              <ul className="space-y-3">
                {items.map((item) => (
                  <li key={item} className="text-sm font-light text-gray-warm leading-relaxed pl-4 border-l border-gold/40">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
