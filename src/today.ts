// Today's date in Ghana, which is on UTC all year
import type { IsoDate } from "./data/types";

export const todayInGhana = (): IsoDate =>
  // toISOString always starts with YYYY-MM-DD, so the first 10 characters fit IsoDate
  new Date().toISOString().slice(0, 10) as IsoDate;
