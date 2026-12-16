"use client";

import { Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { isCurrentPath } from "@/lib/nav";

export interface NavItem {
  label: string;
  href: string;
}

// The current page is marked with a "> " in front and the glow colour (never colour alone).
const linkState =
  "text-ink no-underline hover:text-glow aria-[current=page]:text-glow aria-[current=page]:before:whitespace-pre aria-[current=page]:before:font-mono aria-[current=page]:before:content-['>_']";

/** The main pages as links in the header, from the large screen size up. */
export function DesktopNav({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="hidden items-center gap-x-5 lg:flex lg:flex-1">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          aria-current={isCurrentPath(item.href, pathname) ? "page" : undefined}
          className={`inline-flex min-h-11 items-center font-mono text-sm tracking-wider whitespace-nowrap uppercase ${linkState}`}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}

/**
 * The phone menu: a native disclosure (so it works even before scripts load) with a little script
 * to close it when a page is chosen, on Escape, and when someone taps outside it.
 */
export function MobileMenu({ items }: { items: readonly NavItem[] }) {
  const pathname = usePathname();
  const ref = useRef<HTMLDetailsElement>(null);

  // Choosing a page closes the menu.
  useEffect(() => {
    if (ref.current) ref.current.open = false;
  }, [pathname]);

  useEffect(() => {
    const close = (returnFocus: boolean) => {
      const details = ref.current;
      if (!details?.open) return;
      details.open = false;
      if (returnFocus) details.querySelector("summary")?.focus();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close(true);
    };
    const onPointer = (event: PointerEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) close(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, []);

  return (
    <details ref={ref} className="group relative lg:hidden">
      <summary
        aria-label="Menu"
        className="grid size-11 cursor-pointer list-none place-items-center border border-edge bg-transparent text-ink transition-colors hover:border-glow [&::-webkit-details-marker]:hidden"
      >
        <Menu className="size-5 group-open:hidden" aria-hidden />
        <X className="hidden size-5 group-open:block" aria-hidden />
      </summary>
      <nav
        aria-label="Main"
        className="menu-panel absolute top-full left-0 z-50 mt-2 w-[min(19rem,calc(100vw-2rem))] border border-rule bg-bg-deep p-2"
      >
        <ul>
          {items.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isCurrentPath(item.href, pathname) ? "page" : undefined}
                className={`flex min-h-12 items-center border-b border-rule px-3 text-lg tracking-tight ${linkState}`}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-2">
          <Link
            href="/account"
            className={`flex min-h-12 items-center gap-3 px-3 font-mono text-sm tracking-wider uppercase ${linkState}`}
          >
            <UserRound className="size-5" aria-hidden />
            Account and sign in
          </Link>
        </div>
      </nav>
    </details>
  );
}
