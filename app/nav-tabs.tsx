"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "Families" },
  { href: "/stock", label: "Stock" },
  { href: "/distribute", label: "Distribute" },
  { href: "/report", label: "Report" },
] as const;

export function NavTabs() {
  const pathname = usePathname();

  return (
    <div className="topbar-wrap">
      <header className="topbar">
        <div className="brand-group">
          <span className="brand-mark" aria-hidden="true">
            RD
          </span>
          <div>
            <span className="brand">Ration Desk</span>
            <span className="brand-sub">Karachi Welfare Operations</span>
          </div>
        </div>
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
    </div>
  );
}
