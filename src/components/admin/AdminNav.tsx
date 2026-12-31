"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/inquiries", label: "Inquiries" },
  { href: "/admin/customers", label: "Customers" },
  { href: "/admin/popups", label: "Pop-ups" },
  { href: "/admin/subscribers", label: "Subscribers" },
  { href: "/admin/settings", label: "Settings" },
];

export default function AdminNav({ newInquiries }: { newInquiries: number }) {
  const path = usePathname();
  return (
    <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible -mx-2 px-2 lg:mx-0 lg:px-0">
      {items.map((item) => {
        const active = item.href === "/admin" ? path === "/admin" : path.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex items-center justify-between gap-3 whitespace-nowrap px-4 py-2.5 rounded-sm text-sm font-light tracking-wide transition-colors duration-200 ${
              active ? "bg-white/10 text-white" : "text-gray-400 hover:text-white hover:bg-white/5"
            }`}
          >
            {item.label}
            {item.href === "/admin/inquiries" && newInquiries > 0 && (
              <span className="text-[11px] leading-none bg-gold-light text-charcoal font-medium rounded-full px-2 py-1">
                {newInquiries}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
