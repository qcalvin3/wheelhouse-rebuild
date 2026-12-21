// Turns a service's pricing into the words a customer reads. Anything that
// shows a price (the cards, and the request form or email if they show one)
// should use this, so they can never disagree.
import { BIKE_TYPES } from "./types";
import type {
  BikeType,
  CheckedOn,
  IsoDate,
  Service,
  ShopSettings,
} from "./types";

export const STALE_TEXT = "Ask Kwame for today's price";
export const AFTER_INSPECTION_TEXT =
  "Kwame prices this once he has seen what's needed";

const DAY_MS = 24 * 60 * 60 * 1000;

// Kwame's prices are starting prices: some jobs cost more once the bike is
// open, so a confirmed price always says "From", as his old site did
const from = (cedis: number): string => `From GH₵ ${cedis}`;

// True when a price hasn't been confirmed, was confirmed more than
// priceStaleAfterDays ago, or has a date that can't be read. Either way the
// page shows STALE_TEXT instead
export function isStale(
  checkedOn: CheckedOn,
  today: IsoDate,
  settings: ShopSettings
): boolean {
  if (checkedOn === "not confirmed") {
    return true;
  }
  const days = (Date.parse(today) - Date.parse(checkedOn)) / DAY_MS;
  // An unreadable date gives NaN, and NaN > 60 is false, which would count
  // as fresh. So NaN counts as stale
  return Number.isNaN(days) || days > settings.priceStaleAfterDays;
}

// bikeType is only used by dependsOnBike: without it both prices are listed
// (the cards); with it, just that bike's price (the form line and the email).
// A stale price shows STALE_TEXT either way.
export function describePrice(
  service: Service,
  today: IsoDate,
  settings: ShopSettings,
  bikeType?: BikeType
): string {
  const pricing = service.pricing;
  switch (pricing.kind) {
    case "fixed":
      if (
        pricing.checkedOn === "not confirmed" ||
        isStale(pricing.checkedOn, today, settings)
      ) {
        return STALE_TEXT;
      }
      return from(pricing.cedis);
    case "dependsOnBike": {
      if (
        pricing.checkedOn === "not confirmed" ||
        isStale(pricing.checkedOn, today, settings)
      ) {
        return STALE_TEXT;
      }
      const cedis = pricing.cedis;
      return bikeType
        ? `${from(cedis[bikeType])} (${bikeType} bike)`
        : BIKE_TYPES.map((type) => `${from(cedis[type])} ${type}`).join(" · ");
    }
    case "afterInspection":
      return AFTER_INSPECTION_TEXT;
    default: {
      const missed: never = pricing;
      return missed;
    }
  }
}
