// Turns a service's pricing into the words a customer reads. The cards, the
// request form and the request email all use this, so they can never disagree.
import type { BikeType, IsoDate, Service, ShopSettings } from "./types";

export const STALE_TEXT = "Ask Kwame for today's price";
export const AFTER_INSPECTION_TEXT =
  "Kwame prices this once he has seen what's needed";

const DAY_MS = 24 * 60 * 60 * 1000;

// True when a price was last checked more than priceStaleAfterDays ago
export function isStale(
  checkedOn: IsoDate,
  today: IsoDate,
  settings: ShopSettings
): boolean {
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
