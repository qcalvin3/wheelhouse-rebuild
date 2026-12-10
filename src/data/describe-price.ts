// Turns a service's pricing into the words a customer reads. Anything that
// shows a price (the cards, and the request form or email if they show one)
// should use this, so they can never disagree.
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

// True when a price hasn't been confirmed, or was confirmed more than
// priceStaleAfterDays ago. Either way the page shows STALE_TEXT instead
export function isStale(
  checkedOn: CheckedOn,
  today: IsoDate,
  settings: ShopSettings
): boolean {
  if (checkedOn === "not confirmed") {
    return true;
  }
  const days = (Date.parse(today) - Date.parse(checkedOn)) / DAY_MS;
  return days > settings.priceStaleAfterDays;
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
      return isStale(pricing.checkedOn, today, settings)
        ? STALE_TEXT
        : `GH₵ ${pricing.cedis}`;
    case "dependsOnBike":
      if (isStale(pricing.checkedOn, today, settings)) return STALE_TEXT;
      return bikeType
        ? `GH₵ ${pricing.cedis[bikeType]} (${bikeType} bike)`
        : `GH₵ ${pricing.cedis.standard} standard · GH₵ ${pricing.cedis.mountain} mountain`;
    case "afterInspection":
      return AFTER_INSPECTION_TEXT;
    default: {
      const missed: never = pricing;
      return missed;
    }
  }
}
