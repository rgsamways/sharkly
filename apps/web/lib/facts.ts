import { cacheLife } from "next/cache";
import { factEntries, type FactEntry } from "@/content/facts";
import { factOfTheDay, type FactTopic } from "./fact-rules";

/*
 * Reads for the facts page and the fact of the day. They read the content file
 * (content/facts.ts), not the database, so the pages can be built ahead of time. The fact of the
 * day depends on the date, so that read is cached for about an hour.
 */

export type Fact = FactEntry;

const allFacts: Fact[] = [...factEntries].sort(
  (a, b) => a.topic.localeCompare(b.topic) || a.slug.localeCompare(b.slug),
);

/** The facts in one topic, or all of them, ordered by topic then slug. */
export function filterFacts(topic: FactTopic | null): Fact[] {
  return topic ? allFacts.filter((f) => f.topic === topic) : allFacts;
}

/** How many entries each topic has. */
export function factCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const f of allFacts) counts[f.topic] = (counts[f.topic] ?? 0) + 1;
  return counts;
}

export async function listFacts(topic: FactTopic | null): Promise<Fact[]> {
  return filterFacts(topic);
}

/** How many entries each topic has, for the topic choices. */
export async function countFactsByTopic(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const f of allFacts) counts[f.topic] = (counts[f.topic] ?? 0) + 1;
  return counts;
}

/** Today's fact, chosen from the entries that are not myths. Null when there are none. */
export async function getFactOfTheDay(): Promise<Fact | null> {
  "use cache";
  cacheLife("hours");
  return factOfTheDay(allFacts.filter((f) => f.topic !== "myths"));
}
