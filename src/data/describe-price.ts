// Turns a service's pricing into the words a customer reads. The cards, the
// request form and Kwame's email all use this, so they can never disagree.
import type { BikeType, IsoDate, Service, ShopSettings } from "./types";

export const STALE_TEXT = "Ask Kwame for today's price";
export const NO_PRICE_TEXT = "Kwame prices this once he has seen what's needed";

const DAY_IN_MS = 24 * 60 * 60 * 1000;

// Today's date in Ghana, which is on UTC all year
export const todayInGhana = (): IsoDate =>
  // toISOString always starts with YYYY-MM-DD, so the first 10 characters fit IsoDate
  new Date().toISOString().slice(0, 10) as IsoDate;

// Older than the agreed limit, or a date that can't be read: don't trust the price
const isStale = (
  checkedOn: IsoDate,
  today: IsoDate,
  settings: ShopSettings
): boolean => {
  const ageInDays = (Date.parse(today) - Date.parse(checkedOn)) / DAY_IN_MS;
  if (Number.isNaN(ageInDays)) {
    return true;
  }
  return ageInDays > settings.priceStaleAfterDays;
};

export function describePrice(
  service: Service,
  today: IsoDate,
  settings: ShopSettings,
  bikeType?: BikeType
): string {
  const pricing = service.pricing;
  switch (pricing.kind) {
    case "fixed":
      return isStale(pricing.checkedOn, today, settings)
        ? STALE_TEXT
        : `GH₵ ${pricing.cedis}`;
    case "dependsOnBike":
      if (isStale(pricing.checkedOn, today, settings)) {
        return STALE_TEXT;
      }
      if (bikeType) {
        return `GH₵ ${pricing.cedis[bikeType]} for a ${bikeType} bike`;
      }
      // Every bike type is in cedis (the type requires it), so none is left out
      return Object.entries(pricing.cedis)
        .map(([bike, cedis]) => `GH₵ ${cedis} ${bike}`)
        .join(" · ");
    case "afterInspection":
      return NO_PRICE_TEXT;
    default: {
      const missed: never = pricing; // a fourth kind stops the build here
      return missed;
    }
  }
}
