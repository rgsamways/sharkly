import Link from "next/link";
import type { Species } from "@/lib/species";
import { formatLength, sizeBand, sizeBandLabel } from "@/lib/species-rules";
import { ConservationLabel } from "./conservation-label";

/** One shark as a row in a ranked list: its number, name, size and status. No photo. */
export function SharkRow({ shark, index }: { shark: Species; index: number }) {
  return (
    <li className="border-b border-rule">
      <Link
        href={`/sharks/${shark.slug}`}
        className="group grid grid-cols-[2.5rem_1fr] items-baseline gap-x-3 gap-y-1 py-4 text-ink no-underline sm:grid-cols-[3.5rem_1fr_auto]"
      >
        <span className="font-mono text-sm text-ink-muted">
          {String(index + 1).padStart(2, "0")}
        </span>
        <span>
          <span className="block text-xl font-semibold tracking-tight group-hover:text-glow">
            {shark.commonName}
          </span>
          <span className="block text-ink-muted">
            {sizeBandLabel(sizeBand(shark.maxLengthCm))} · up to {formatLength(shark.maxLengthCm)}
          </span>
        </span>
        <span className="col-start-2 sm:col-start-3">
          <ConservationLabel code={shark.iucnStatus} />
        </span>
      </Link>
    </li>
  );
}
