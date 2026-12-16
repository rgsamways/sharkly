import type { Metadata } from "next";
import { LinkButton } from "@/components/link-button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

/** Shown for any address that does not exist. It carries its own header and footer. */
export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-12 sm:px-6 sm:py-16"
      >
        <p className="font-mono text-sm tracking-widest text-glow uppercase">Error 404</p>
        <h1 className="mt-2 text-title font-semibold">This page swam away</h1>
        <p className="mt-3 max-w-xl text-ink-muted">
          We couldn&apos;t find that page. It may have moved, or the address may have a typo.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <LinkButton href="/">Back to Sharkly</LinkButton>
          <LinkButton href="/sharks" variant="ghost">
            All the sharks
          </LinkButton>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
