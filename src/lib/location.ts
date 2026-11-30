/**
 * Where the business operates. Set NEXT_PUBLIC_CITY to "adelaide" or "brisbane"
 * (add more presets below). Drives copy, the same-day cutoff timezone and licence wording.
 */
const presets = {
  adelaide: { city: "Adelaide", state: "SA", stateName: "South Australia", timezone: "Australia/Adelaide", postcodeHint: "5000" },
  brisbane: { city: "Brisbane", state: "QLD", stateName: "Queensland", timezone: "Australia/Brisbane", postcodeHint: "4000" },
} as const;

type Key = keyof typeof presets;
const key = (process.env.NEXT_PUBLIC_CITY || "adelaide").toLowerCase() as Key;

export const location = presets[key] ?? presets.adelaide;
