// What the parts of the page share about the data, worked out once when the
// page loads: today's date in Ghana, and whether the data passed its checks.
// The data is bundled into the page, so neither changes while it is open.
import { checkData } from "./data/check";
import { services, settings } from "./data/services";
import type { IsoDate } from "./data/types";

// Only the shape YYYY-MM-DD. Whether the date is real is checkData's job
const looksLikeIsoDate = (value: string): value is IsoDate =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

// Today in Ghana, which is on UTC all year
const todayInGhana = (): IsoDate => {
  const day = new Date().toISOString().slice(0, 10);
  if (!looksLikeIsoDate(day)) {
    throw new Error(`Unexpected date format: ${day}`);
  }
  return day;
};

export const today = todayInGhana();

const dataProblems = checkData(services, settings, today);
for (const problem of dataProblems) {
  // eslint-disable-next-line no-console -- data mistakes must be visible to whoever edits services.ts
  console.error(`Service data: ${problem}`);
}

// True when the data failed its checks at load. Then no price is shown
// anywhere: a wrong price is worse than no price
export const dataBrokenAtLoad = dataProblems.length > 0;
