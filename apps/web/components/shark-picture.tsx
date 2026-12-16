/**
 * A shark's picture, or a friendly silhouette until a real one exists. Both have a text
 * alternative naming the species. A real image always shows its credit.
 */

import { imageAtWidth } from "@/lib/species-images";

/** Photos where the whole fish would be cut off by the square crop, so they are shown in full. */
const SHOW_WHOLE = new Set(["kitefin-shark", "spined-pygmy-shark"]);

function Silhouette({ name, compact }: { name: string; compact: boolean }) {
  return (
    <div
      role="img"
      aria-label={`${name}: picture coming soon`}
      className="relative grid aspect-[3/2] w-full place-items-center overflow-hidden border border-rule bg-surface"
    >
      <svg viewBox="0 0 120 60" className="w-2/3 text-ink-muted" aria-hidden>
        <path
          fill="currentColor"
          d="M6 38C22 28 40 24 58 24L66 8C70 18 74 22 80 25C92 26 102 30 110 34L116 18C114 28 113 33 112 37L118 54C108 46 100 44 92 44C74 46 62 49 52 49L42 58L40 49C24 48 12 44 6 38Z"
        />
        <circle cx="21" cy="37" r="1.8" fill="var(--color-surface)" />
        <path
          d="M34 34l-2 8M38 34l-2 8M42 34l-2 8"
          stroke="var(--color-surface)"
          strokeWidth="1.2"
          strokeLinecap="round"
          fill="none"
        />
      </svg>
      {!compact && (
        <span className="absolute bottom-2 left-3 font-mono text-xs tracking-wide text-ink-muted">
          Picture coming soon
        </span>
      )}
    </div>
  );
}

export function SharkPicture({
  name,
  slug,
  imageUrl,
  imageCredit,
  imageCreditUrl = null,
  compact = false,
  width = 960,
  priority = false,
}: {
  name: string;
  slug: string;
  imageUrl: string | null;
  /** The visible credit line. Shown under the photo when there is one. */
  imageCredit: string | null;
  /** Where the credit links to (the image's page on Wikimedia Commons). */
  imageCreditUrl?: string | null;
  /** Small thumbnails leave out the "coming soon" caption, which would not fit. */
  compact?: boolean;
  /** Cards and thumbnails ask Wikimedia for the smaller 500 pixel version. */
  width?: 500 | 960;
  /** The first photo on a page loads right away; the rest load as you scroll. */
  priority?: boolean;
}) {
  if (!imageUrl) return <Silhouette name={name} compact={compact} />;
  return (
    <figure>
      {/* eslint-disable-next-line @next/next/no-img-element -- Wikimedia serves the sizes for us */}
      <img
        src={imageAtWidth(imageUrl, width)}
        alt={name}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={`photo-fade aspect-[3/2] w-full bg-surface ${SHOW_WHOLE.has(slug) ? "object-contain" : "object-cover"}`}
      />
      {imageCredit && (
        <figcaption className="mt-1 font-mono text-xs text-ink-muted">
          {imageCreditUrl ? (
            <a
              href={imageCreditUrl}
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline underline-offset-2"
            >
              {imageCredit}
            </a>
          ) : (
            imageCredit
          )}
        </figcaption>
      )}
    </figure>
  );
}
