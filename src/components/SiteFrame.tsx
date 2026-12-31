"use client";

import { usePathname } from "next/navigation";
import SitePopup from "@/components/SitePopup";

// The public site gets the navbar, footer and pop-ups. The admin under /admin
// has its own frame and gets none of them.
export default function SiteFrame({
  navbar,
  footer,
  children,
}: {
  navbar: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const path = usePathname();
  if (path.startsWith("/admin")) return <>{children}</>;
  return (
    <>
      {navbar}
      <main className="flex-1">{children}</main>
      {footer}
      <SitePopup />
    </>
  );
}
