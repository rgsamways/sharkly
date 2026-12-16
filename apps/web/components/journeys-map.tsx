import type { JourneyDataset } from "@/content/journeys";
import { landRings } from "@/content/land";
import { areaText, buildJourneyMap, captionText, type MapJourney } from "@/lib/journey-map";

/**
 * The journeys map on a species page: every tagged shark's estimated route drawn together in a
 * quiet style, with a list of "Shark 1, 2, 3..." under it. Picking one in the list draws that
 * shark's route in colour and fades the rest. It is built from native radio buttons and a few
 * generated CSS rules (using :has), so it needs no client JavaScript and works with a keyboard
 * and a screen reader. The wording and the data credit are part of the feature: these are past,
 * estimated routes, never live positions, and nobody here endorses Sharkly.
 */
export function JourneysMap({
  slug,
  speciesName,
  journeys,
  dataset,
}: {
  /** The species slug (kebab-case); it names this map's CSS, so it must be safe in a class name. */
  slug: string;
  speciesName: string;
  journeys: MapJourney[];
  dataset: JourneyDataset;
}) {
  const map = buildJourneyMap(journeys, landRings);
  if (!map || !/^[a-z0-9-]+$/.test(slug)) return null;

  const scope = `jm-${slug}`;
  const idFor = (i: number | "all") => `${scope}-pick-${i}`;
  const caption = captionText(map.summary);
  const area = areaText(map.summary);
  const description = `Map of ${speciesName} journeys, ${area}. It shows the estimated routes of ${map.summary.count} tagged ${map.summary.count === 1 ? "shark" : "sharks"}. The list under the map lets you pick one shark to follow.`;

  // Everything below is built from indexes and the checked slug, never from visitor input.
  const css = [
    `.${scope} .jp{stroke:var(--color-ink-muted);stroke-width:2.4;opacity:.6}`,
    `.${scope}:has(.jr-one:checked) .jp{opacity:.14}`,
    `.${scope} .jmk{display:none}`,
    ...map.tracks.flatMap((_, i) => [
      `.${scope}:has(#${idFor(i)}:checked) .jp-${i}{stroke:var(--color-glow);stroke-width:7;opacity:1}`,
      `.${scope}:has(#${idFor(i)}:checked) .jmk-${i}{display:inline}`,
    ]),
  ].join("");

  return (
    <section className={`${scope} mt-8`} aria-labelledby={`${scope}-h`}>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <h2 id={`${scope}-h`} className="text-heading font-semibold">
        Where they have travelled
      </h2>
      <p className="mt-2 max-w-2xl text-ink-muted">
        These are past journeys worked out from tags. They are not where the sharks are now.
      </p>

      <figure className="mt-3">
        <svg
          viewBox={`0 0 ${map.width} ${map.height}`}
          role="img"
          aria-labelledby={`${scope}-t ${scope}-d`}
          className="block h-auto w-full border border-rule"
          style={{ background: "var(--color-bg-deep)" }}
        >
          <title id={`${scope}-t`}>{`Journeys of tagged ${speciesName.toLowerCase()}s`}</title>
          <desc id={`${scope}-d`}>{description}</desc>
          <path
            d={map.land}
            fill="var(--color-surface)"
            stroke="var(--color-edge)"
            strokeWidth="1.5"
          />
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            {map.tracks.map((t, i) => (
              <path key={t.label} d={t.d} className={`jp jp-${i}`} />
            ))}
          </g>
          {map.tracks.map((t, i) => (
            <g key={t.label} className={`jmk jmk-${i}`}>
              <circle
                cx={t.start[0]}
                cy={t.start[1]}
                r="15"
                fill="var(--color-bg)"
                stroke="var(--color-glow)"
                strokeWidth="7"
              />
              <circle
                cx={t.end[0]}
                cy={t.end[1]}
                r="15"
                fill="var(--color-glow)"
                stroke="var(--color-bg)"
                strokeWidth="5"
              />
            </g>
          ))}
        </svg>

        <figcaption className="mt-3 text-sm">
          <p className="font-semibold">{caption}</p>
          <p className="mt-1 text-ink-muted">
            Positions are estimates and can be well off the real path. Picking a shark marks where
            its route starts (open circle) and where it ends (solid dot).
          </p>
        </figcaption>
      </figure>

      <fieldset className="mt-3">
        <legend className="font-mono text-xs tracking-widest text-ink-muted uppercase">
          Pick a shark to follow
        </legend>
        <div className="mt-2 flex flex-wrap gap-2">
          <Choice id={idFor("all")} name={`${scope}-pick`} label="Show all" checked all />
          {map.tracks.map((t, i) => (
            <Choice key={t.label} id={idFor(i)} name={`${scope}-pick`} label={t.label} />
          ))}
        </div>
      </fieldset>

      <p className="mt-3 text-xs text-ink-muted">
        {dataset.attribution}{" "}
        <a
          href={dataset.recordUrl}
          rel="noopener noreferrer"
          className="text-glow underline underline-offset-4"
        >
          Dataset record
        </a>
        {" · "}
        <a
          href={dataset.licenceUrl}
          rel="noopener noreferrer"
          className="text-glow underline underline-offset-4"
        >
          Licence
        </a>
      </p>
    </section>
  );
}

function Choice({
  id,
  name,
  label,
  checked,
  all,
}: {
  id: string;
  name: string;
  label: string;
  checked?: boolean;
  all?: boolean;
}) {
  return (
    <label htmlFor={id} className="cursor-pointer">
      <input
        id={id}
        type="radio"
        name={name}
        defaultChecked={checked}
        className={`peer sr-only ${all ? "jr-all" : "jr-one"}`}
      />
      <span className="inline-flex min-h-11 min-w-11 items-center justify-center border border-edge bg-transparent px-4 font-mono text-sm tracking-wider uppercase peer-checked:border-glow peer-checked:bg-glow peer-checked:text-on-glow peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-glow">
        {label}
      </span>
    </label>
  );
}
