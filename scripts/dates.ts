// Dates for the scripts GitHub Actions runs with Node.
import type { IsoDate } from "../src/data/types";

export const DAY_MS = 24 * 60 * 60 * 1000;

const isIsoDate = (value: string): value is IsoDate =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

// A moment in time as a UTC calendar date, which is Ghana's date too
export const isoDay = (time: number): IsoDate => {
  const day = new Date(time).toISOString().slice(0, 10);
  if (!isIsoDate(day)) {
    throw new Error(`Unexpected date format: ${day}`);
  }
  return day;
};
