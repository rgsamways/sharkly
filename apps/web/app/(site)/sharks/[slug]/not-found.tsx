import Link from "next/link";
import { LinkButton } from "@/components/link-button";

export default function SharkNotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-title font-semibold">We couldn&apos;t find that shark</h1>
      <p className="mt-3 max-w-xl text-ink-muted">
        Maybe it swam off, or the address has a typo. Here is the whole school of them.
      </p>
      <div className="mt-6">
        <LinkButton href="/sharks">See all the sharks</LinkButton>
      </div>
      <p className="mt-2">
        <Link href="/" className="inline-flex min-h-11 items-center underline underline-offset-4">
          Back to the home page
        </Link>
      </p>
    </main>
  );
}
