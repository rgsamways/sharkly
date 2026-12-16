import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { FeaturedExtras, FeaturedSharkHero } from "@/components/featured-shark";
import { LinkButton } from "@/components/link-button";
import { getCurrentFeature } from "@/lib/species";
import { PageLoading } from "@/components/page-loading";

export const metadata: Metadata = {
  title: "Shark of the Month",
  description: "Meet a new shark every month.",
};

export default function SharkOfTheMonthPage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12">
      <Suspense fallback={<PageLoading />}>
        <Current />
      </Suspense>
    </main>
  );
}

async function Current() {
  await connection();
  const feature = await getCurrentFeature();
  if (!feature) {
    return (
      <div className="mx-auto max-w-xl py-12 text-center">
        <h1 className="text-title leading-none font-semibold tracking-[-0.04em]">
          Our first shark is coming soon
        </h1>
        <p className="mt-4 text-lg text-ink-muted">
          Every month we pick one shark and tell you everything good about it. While you wait, meet
          them all.
        </p>
        <div className="mt-6 flex justify-center">
          <LinkButton href="/sharks">Browse all the sharks</LinkButton>
        </div>
      </div>
    );
  }
  return (
    <>
      <FeaturedSharkHero feature={feature} isCurrent={feature.isCurrent} heading="h1" showPhoto />
      <FeaturedExtras feature={feature} />
    </>
  );
}
