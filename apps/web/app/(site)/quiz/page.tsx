import type { Metadata } from "next";
import { Suspense } from "react";
import { Button } from "@/components/ui/button";
import { quizQuestions } from "@/content/quiz";

export const metadata: Metadata = {
  title: "Which shark are you?",
  description: "Answer six quick questions and find out which shark matches you.",
};

export default function QuizPage({ searchParams }: PageProps<"/quiz">) {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-2xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="text-title leading-none font-semibold tracking-[-0.04em]">
        Which shark are you?
      </h1>
      <p className="mt-4 text-lg text-ink-muted">
        Six quick questions. Pick the answer that sounds most like you.
      </p>
      <Suspense fallback={null}>
        <MissingNote searchParams={searchParams} />
      </Suspense>
      <form action="/quiz/result" method="get" className="mt-6">
        {quizQuestions.map((question, qi) => (
          <fieldset key={question.prompt} className="border-t border-rule py-6">
            <legend className="float-left w-full text-xl font-semibold">
              <span className="font-mono text-glow">{String(qi + 1).padStart(2, "0")}</span>{" "}
              {question.prompt}
            </legend>
            <div className="clear-both grid gap-2 pt-3">
              {question.options.map((option, oi) => (
                <label key={option.label} className="block cursor-pointer">
                  <input
                    type="radio"
                    name={`q${qi + 1}`}
                    value={oi}
                    required
                    className="peer sr-only"
                  />
                  <span className="flex min-h-11 items-center border border-edge px-4 py-2.5 transition-colors before:mr-3 before:font-mono before:content-['○'] hover:border-glow peer-checked:border-glow peer-checked:bg-surface peer-checked:font-semibold peer-checked:before:text-glow peer-checked:before:content-['●'] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-glow">
                    {option.label}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <Button type="submit" className="mt-2 h-12 w-full text-base">
          Show me my shark
        </Button>
      </form>
    </main>
  );
}

/** Shown when someone is sent back because a question was left blank. */
async function MissingNote({ searchParams }: Pick<PageProps<"/quiz">, "searchParams">) {
  const { missing } = await searchParams;
  if (!missing) return null;
  return (
    <p className="mt-4 border-l-2 border-glow bg-surface p-3" role="alert">
      Almost there! Please answer every question and try again.
    </p>
  );
}
