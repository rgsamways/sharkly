import { LinkButton } from "@/components/link-button";

export default function QuizResultNotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <h1 className="text-title font-semibold">We don&apos;t have that result</h1>
      <p className="mt-3 max-w-xl text-ink-muted">
        That shark isn&apos;t one of the quiz answers. Why not find yours?
      </p>
      <div className="mt-6">
        <LinkButton href="/quiz">Take the quiz</LinkButton>
      </div>
    </main>
  );
}
