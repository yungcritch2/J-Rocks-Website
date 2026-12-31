import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Your Account",
  robots: { index: false, follow: false },
};

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <section className="pt-32 pb-24 px-6">{children}</section>;
}
