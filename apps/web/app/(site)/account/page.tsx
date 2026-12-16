import type { Metadata } from "next";
import { Suspense } from "react";
import { SignOutButton } from "@/components/auth-forms";
import { RequestDeleteButton } from "@/components/delete-account";
import { requireUser } from "@/lib/session";
import { PageLoading } from "@/components/page-loading";

export const metadata: Metadata = { title: "Your account", robots: { index: false } };

export default function AccountPage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <Suspense fallback={<PageLoading />}>
        <AccountContents />
      </Suspense>
    </main>
  );
}

async function AccountContents() {
  const user = await requireUser("/account");
  return (
    <section className="border border-rule bg-surface p-5 sm:p-8">
      <h1 className="text-title font-semibold">Your account</h1>
      <dl className="mt-4 space-y-3">
        <div>
          <dt className="text-sm text-ink-muted">Name</dt>
          <dd className="font-semibold break-words">{user.name}</dd>
        </div>
        <div>
          <dt className="text-sm text-ink-muted">Email</dt>
          <dd className="font-semibold break-all">{user.email}</dd>
        </div>
      </dl>
      <p className="mt-6 text-ink-muted">
        You&rsquo;re in the club. Each month you&rsquo;ll meet a new shark here.
      </p>
      <div className="mt-6">
        <SignOutButton />
      </div>
      <div className="mt-10 border-t border-rule pt-6">
        <h2 className="text-xl font-semibold">Delete my account</h2>
        <p className="mt-2 text-ink-muted">
          This removes your account, your sign-in records and your votes for good. We&rsquo;ll email
          you a link first, and nothing is deleted until you confirm.
        </p>
        <div className="mt-4">
          <RequestDeleteButton />
        </div>
      </div>
    </section>
  );
}
