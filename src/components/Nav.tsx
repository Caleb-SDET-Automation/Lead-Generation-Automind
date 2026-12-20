import Link from "next/link";
import { Suspense } from "react";
import { NavLinks } from "./NavLinks";
import { NAV_ITEMS } from "./nav-items";

function StaticLinks() {
  return (
    <ul className="flex flex-wrap items-center gap-1">
      {NAV_ITEMS.map((item) => (
        <li key={item.href}>
          <Link
            href={item.href}
            className="rounded-md px-2.5 py-1.5 text-sm font-medium text-muted"
          >
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Nav() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-surface/90 backdrop-blur">
      <nav
        aria-label="Primary"
        className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-2.5"
      >
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <span
            aria-hidden
            className="inline-block h-5 w-5 rounded bg-brand"
          />
          <span>
            Automind <span className="text-brand">LeadDesk</span>
          </span>
        </Link>
        <Suspense fallback={<StaticLinks />}>
          <NavLinks />
        </Suspense>
      </nav>
    </header>
  );
}
