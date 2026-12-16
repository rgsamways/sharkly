import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LinkButton } from "@/components/link-button";
import { quizResults } from "@/content/quiz";
import { quizResultPreview } from "@/lib/previews";

// These pages look up the address first so that an unknown one answers a real 404 straight away.
// Every real address is built ahead of time (generateStaticParams), so visitors still get them
// instantly. Saying so here tells Next the wait is on purpose.
export const instant = false;

export function generateStaticParams() {
  return quizResults.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/quiz/result/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  return quizResultPreview(slug) ?? { title: "Which shark are you?" };
}

export default async function QuizResultPage({ params }: PageProps<"/quiz/result/[slug]">) {
  const { slug } = await params;
  const result = quizResults.find((r) => r.slug === slug);
  if (!result) notFound();

  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <p className="font-mono text-xs tracking-widest text-ink-muted uppercase">
        Which shark are you?
      </p>
      <h1 className="mt-3 text-title leading-none font-semibold tracking-[-0.04em] [overflow-wrap:anywhere]">
        You&apos;re a {result.title}!
      </h1>
      <p className="mt-6 text-lg">{result.description}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <LinkButton href={`/sharks/${result.slug}`}>Meet the {result.title}</LinkButton>
        <LinkButton href="/quiz" variant="ghost">
          Take the quiz again
        </LinkButton>
      </div>
      <p className="mt-6 text-sm text-ink-muted">
        Want a friend to see your shark? Send them this page&apos;s link.{" "}
        <Link
          href="/sharks"
          className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
        >
          Browse all the sharks
        </Link>
      </p>
    </main>
  );
}
