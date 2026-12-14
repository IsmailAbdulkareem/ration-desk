"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Families" },
  { href: "/stock", label: "Stock" },
] as const;

export function NavTabs() {
  const pathname = usePathname();

  return (
    <header className="topbar">
      <span className="brand">Ration Desk</span>
      <nav className="tabs" aria-label="Main sections">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`tab ${isActive ? "tab-active" : ""}`}
              aria-current={isActive ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
