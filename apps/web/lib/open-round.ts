import { cacheLife } from "next/cache";
import { openRound } from "./voting";

/** The open voting round, or null. Cached for about an hour so pages can be built ahead of time. */
export async function getOpenRound() {
  "use cache";
  cacheLife("hours");
  return openRound();
}
