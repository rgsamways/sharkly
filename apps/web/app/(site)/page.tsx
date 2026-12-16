import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { FeaturedSharkHero } from "@/components/featured-shark";
import { LinkButton } from "@/components/link-button";
import { LogItem, LogList } from "@/components/log-list";
import { site } from "@/content/site";
import { getFactOfTheDay } from "@/lib/facts";
import { getHomeFeatures } from "@/lib/species";
import { openRound } from "@/lib/voting";
import { monthLabel } from "@/lib/species-rules";

export default function HomePage() {
  return (
    <main
      id="main"
      tabIndex={-1}
      className="log-scope mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-12"
    >
      <Suspense fallback={<Welcome />}>
        <Features />
      </Suspense>
      <Suspense fallback={null}>
        <FactOfTheDay />
      </Suspense>
      <Suspense fallback={null}>
        <VoteCard />
      </Suspense>
      <LogList>
        <LogItem title="Which shark are you?">
          <p className="max-w-xl text-lg text-ink-muted">
            Six quick questions, and we will match you with a shark.
          </p>
          <div className="mt-2">
            <LinkButton href="/quiz" variant="ghost">
              Take the quiz
            </LinkButton>
          </div>
        </LogItem>
        <LogItem title="Join the Shark of the Month club">
          <p className="max-w-xl text-lg text-ink-muted">
            One shark every month, with the best facts and the weirdest details. It&apos;s free.
          </p>
          <div className="mt-2">
            <LinkButton href="/join" variant="ghost">
              Join for free
            </LinkButton>
          </div>
        </LogItem>
      </LogList>
    </main>
  );
}

/** Shown while the page loads, and when no shark has been featured yet. */
function Welcome() {
  return (
    <section className="border-b border-rule pt-6 pb-12">
      <h1 className="text-display leading-none font-semibold tracking-[-0.045em]">{site.name}</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink-muted">{site.tagline}</p>
      <div className="mt-6">
        <LinkButton href="/sharks" variant="ghost">
          Browse all the sharks
        </LinkButton>
      </div>
    </section>
  );
}

async function Features() {
  await connection();
  const { current, previous } = await getHomeFeatures();
  if (!current) return <Welcome />;
  return (
    <>
      <FeaturedSharkHero feature={current} isCurrent={current.isCurrent} heading="h1" />
      {previous.length > 0 && (
        <LogList>
          <LogItem title="Sharks we have met">
            <ul className="border-t border-rule">
              {previous.map(({ month, teaser, species: shark }) => (
                <li key={month}>
                  <Link
                    href={`/sharks/${shark.slug}`}
                    className="group block border-b border-rule py-5 text-ink no-underline"
                  >
                    <span className="font-mono text-xs tracking-widest text-glow uppercase">
                      {monthLabel(month)}
                    </span>
                    <span className="mt-1 block text-xl font-semibold tracking-tight group-hover:text-glow">
                      {shark.commonName}
                    </span>
                    <span className="block max-w-xl text-ink-muted">{teaser}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </LogItem>
        </LogList>
      )}
    </>
  );
}

/** One fact a day, the same for everyone. Leaves itself out when there are no facts yet. */
async function FactOfTheDay() {
  await connection();
  const fact = await getFactOfTheDay();
  if (!fact) return null;
  return (
    <LogList>
      <LogItem title="Fact of the day">
        <p className="text-lg font-semibold">{fact.title}</p>
        <p className="max-w-xl">{fact.body}</p>
        <p>
          <Link
            href={`/facts#${fact.slug}`}
            className="inline-flex min-h-11 items-center text-glow underline underline-offset-4"
          >
            Sources and more facts
          </Link>
        </p>
      </LogItem>
    </LogList>
  );
}

/** Invites people to vote while a round is open. Leaves itself out when voting is closed. */
async function VoteCard() {
  await connection();
  const round = openRound();
  if (!round) return null;
  return (
    <LogList>
      <LogItem title={`Help choose ${monthLabel(round.month)}'s shark`}>
        <p className="max-w-xl text-lg text-ink-muted">
          Three sharks, one winner, and club members decide.
        </p>
        <div className="mt-2">
          <LinkButton href="/vote" variant="ghost">
            See the candidates
          </LinkButton>
        </div>
      </LogItem>
    </LogList>
  );
}
