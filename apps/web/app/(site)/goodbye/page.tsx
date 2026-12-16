import type { Metadata } from "next";
import { LinkButton } from "@/components/link-button";

export const metadata: Metadata = { title: "Goodbye", robots: { index: false } };

export default function GoodbyePage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-title font-semibold">Your account is deleted</h1>
      <p className="mt-3 text-ink-muted">
        Your account, sign-in records and votes have been removed. Thank you for spending time with
        the sharks. You can still read everything on Sharkly, and you&rsquo;re welcome to join again
        whenever you like.
      </p>
      <div className="mt-6">
        <LinkButton href="/">Back to Sharkly</LinkButton>
      </div>
    </main>
  );
}
