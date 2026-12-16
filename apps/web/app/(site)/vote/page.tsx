import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { LinkButton } from "@/components/link-button";
import { Button } from "@/components/ui/button";
import type { VotingRound } from "@/content/voting";
import { speciesEntries } from "@/content/species";
import { getOpenRound } from "@/lib/open-round";
import { getCurrentUser } from "@/lib/session";
import { monthLabel } from "@/lib/species-rules";
import { getMyVote, getTally } from "@/lib/votes";
import { castVote } from "./actions";

export const metadata: Metadata = {
  title: "Vote for the next shark",
  description: "Club members help choose a future Shark of the Month.",
};

export default function VotePage() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      <Round />
    </main>
  );
}

/**
 * The heading and the three candidates need nobody's sign-in, so they arrive with the page. Only
 * the parts that belong to the visitor (their vote button, the counts after they vote, the
 * invitation to join) load after, and they never move the candidates.
 */
async function Round() {
  const round = await getOpenRound();
  if (!round) {
    return (
      <div className="max-w-xl py-12">
        <h1 className="text-title font-semibold">Voting is closed for now</h1>
        <p className="mt-3 text-ink-muted">
          We open a new vote every so often. Meanwhile, meet this month&apos;s shark.
        </p>
        <div className="mt-6">
          <LinkButton href="/shark-of-the-month">Shark of the Month</LinkButton>
        </div>
      </div>
    );
  }

  return (
    <>
      <p className="font-mono text-sm tracking-widest text-glow uppercase">Club vote</p>
      <h1 className="mt-2 text-title font-semibold">
        Help choose {monthLabel(round.month)}&apos;s shark
      </h1>
      <p className="mt-3 max-w-2xl text-ink-muted">
        Three sharks, one winner. Members vote for the one they most want to meet.
      </p>
      <Suspense fallback={<Candidates round={round} personal={null} />}>
        <Personal round={round} />
      </Suspense>
    </>
  );
}

interface PersonalState {
  signedIn: boolean;
  myVote: string | null;
  tally: Record<string, number> | null;
}

/** The visitor's own state: signed in or not, their vote, and the counts once they have voted. */
async function Personal({ round }: { round: VotingRound }) {
  await connection();
  const user = await getCurrentUser();
  const myVote = user ? await getMyVote(user.id, round.month) : null;
  // The counts are only fetched for someone who has voted, so they cannot sway anyone's choice.
  const tally = myVote ? await getTally(round.month) : null;
  return <Candidates round={round} personal={{ signedIn: Boolean(user), myVote, tally }} />;
}

/** The candidates. With no `personal` state yet, they show as plain, readable entries. */
function Candidates({ round, personal }: { round: VotingRound; personal: PersonalState | null }) {
  const myVote = personal?.myVote ?? null;
  const tally = personal?.tally ?? null;
  const total = tally ? Object.values(tally).reduce((a, b) => a + b, 0) : 0;

  return (
    <>
      <ol className="mt-8 border-t border-rule">
        {round.candidates.map((slug, i) => {
          const shark = speciesEntries.find((s) => s.slug === slug)!;
          const chosen = myVote === slug;
          const count = tally?.[slug] ?? 0;
          return (
            <li key={slug} className="border-b border-rule py-5">
              <div className="grid grid-cols-[2.5rem_1fr] gap-x-3 sm:grid-cols-[3.5rem_1fr]">
                <span className="font-mono text-sm text-ink-muted">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h2 className="text-xl font-semibold tracking-tight">{shark.commonName}</h2>
                  <p className="mt-1 text-ink-muted">{round.hooks[slug]}</p>
                  <p className="mt-2">
                    <a
                      href={`/sharks/${slug}`}
                      className="inline-flex min-h-11 items-center underline underline-offset-4"
                    >
                      See the full profile
                    </a>
                  </p>

                  {tally && (
                    <div className="mt-2 max-w-md">
                      <div className="flex justify-between font-mono text-sm">
                        <span>{chosen ? "Your vote" : "Votes"}</span>
                        <span>{count}</span>
                      </div>
                      <div
                        className="mt-1 h-2 bg-rule"
                        role="img"
                        aria-label={`${count} of ${total} votes`}
                      >
                        <div
                          className="h-full bg-glow"
                          style={{ width: `${total ? Math.round((count / total) * 100) : 0}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {personal?.signedIn && (
                    <form action={castVote} className="mt-4">
                      <input type="hidden" name="candidate" value={slug} />
                      <Button
                        type="submit"
                        variant={chosen ? "secondary" : "default"}
                        disabled={chosen}
                        className="w-full sm:w-auto"
                      >
                        {chosen
                          ? "✓ Your vote"
                          : myVote
                            ? "Change my vote to this"
                            : "Vote for this shark"}
                      </Button>
                    </form>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      {personal && !personal.signedIn && (
        <div className="mt-6 border-l-2 border-glow bg-surface p-4 sm:p-5">
          <p className="font-semibold">Join the club to vote. It&apos;s free.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <LinkButton href="/join">Join the club</LinkButton>
            <LinkButton href="/sign-in?next=%2Fvote" variant="ghost">
              Sign in
            </LinkButton>
          </div>
        </div>
      )}

      {personal && (
        <p className="mt-6 text-ink-muted">
          {myVote
            ? "Thanks for voting! You can change your vote while the round is open."
            : "The results appear after you vote, so nobody is swayed by the totals."}
        </p>
      )}
    </>
  );
}
