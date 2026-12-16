import Link from "next/link";
import { Suspense } from "react";
import { site } from "@/content/site";
import { HeaderAccount, SignedOutLinks } from "./header-account";
import { DesktopNav, MobileMenu } from "./site-nav";

/**
 * One row: the menu button (phones), the wordmark, the main pages (wide screens) and the account
 * buttons. It stays at the top of the screen while the page scrolls, and is only lightly tinted so
 * the sunlight glow shows through at the top of the page.
 */
export function SiteHeader() {
  const lead = site.name.slice(0, -2);
  const tail = site.name.slice(-2);
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-bg/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center gap-2 px-4 py-1 sm:px-6 lg:gap-4">
        <MobileMenu items={site.nav} />
        <Link
          href="/"
          className="inline-flex min-h-11 items-center font-display text-2xl font-bold tracking-tighter text-ink no-underline"
        >
          {lead}
          <span className="text-glow">{tail}</span>
        </Link>
        <DesktopNav items={site.nav} />
        <div className="ml-auto">
          <Suspense fallback={<SignedOutLinks />}>
            <HeaderAccount />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
