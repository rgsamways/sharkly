/**
 * The open data sets that feed the journeys maps on species pages. Each one is published by
 * Fisheries and Oceans Canada (DFO) under the Open Government Licence - Canada, which allows our
 * use (commercial included) if we credit the source, link the licence, and do not suggest DFO
 * endorses Sharkly or use its logos. Load them with `pnpm --filter @sharkly/web seed:journeys`.
 *
 * The credit text lives here, in one place, so it cannot drift: a unit test checks it still holds
 * the licence statement, DFO's name and the record link.
 */

export interface JourneyDataset {
  /** A short key stored with each journey, for example "dfo-white-shark". */
  key: string;
  /** The species page the map appears on. */
  speciesSlug: string;
  /** Who published it. */
  publisher: string;
  /** The data set's title on open.canada.ca. */
  title: string;
  /** The open.canada.ca record id; the loader asks the portal's API for the file address. */
  recordId: string;
  /** The human-readable record page, linked from the credit. */
  recordUrl: string;
  /** The name of the downloadable resource that holds the location estimates. */
  resourceName: string;
  /** The licence as the record names it. Anything else is refused when loading. */
  licence: string;
  licenceUrl: string;
  /** The attribution the licence asks for, shown under every map. */
  attribution: string;
}

export const OPEN_GOVERNMENT_LICENCE = "Open Government Licence - Canada";
export const OPEN_GOVERNMENT_LICENCE_URL =
  "https://open.canada.ca/en/open-government-licence-canada";

/** The statement the licence prescribes when the provider gives none of its own. */
export const LICENCE_STATEMENT =
  "Contains information licensed under the Open Government Licence – Canada.";

export const journeyDatasets: JourneyDataset[] = [
  {
    key: "dfo-white-shark",
    speciesSlug: "great-white-shark",
    publisher: "Fisheries and Oceans Canada",
    title: "Pelagic Shark Satellite Tag data - White Shark",
    recordId: "d6944567-65f1-429d-8055-1102354967aa",
    recordUrl: "https://open.canada.ca/data/en/dataset/d6944567-65f1-429d-8055-1102354967aa",
    resourceName: "GPE3 location estimates - White Shark",
    licence: OPEN_GOVERNMENT_LICENCE,
    licenceUrl: OPEN_GOVERNMENT_LICENCE_URL,
    attribution: `Tracking data: Fisheries and Oceans Canada. ${LICENCE_STATEMENT}`,
  },
];
