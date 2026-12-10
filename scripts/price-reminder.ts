// The weekly price reminder, run by .github/workflows/price-reminder.yml.
// Prints a GitHub issue body listing every price that will stop showing on
// the site within REMIND_DAYS, using the same isStale rule as the cards.
// Prints nothing when every price is fine, so no issue is opened.
import { services, settings } from "../src/data/services";
import { isStale } from "../src/data/describe-price";
import type { IsoDate } from "../src/data/types";

const REMIND_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;

const isIsoDate = (value: string): value is IsoDate =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

// A moment in time as a UTC calendar date, which is Ghana's date too
const isoDay = (time: number): IsoDate => {
  const day = new Date(time).toISOString().slice(0, 10);
  if (!isIsoDate(day)) {
    throw new Error(`Unexpected date format: ${day}`);
  }
  return day;
};

const today = isoDay(Date.now());
const inTwoWeeks = isoDay(Date.now() + REMIND_DAYS * DAY_MS);

const due = Object.values(services).flatMap((service) => {
  const pricing = service.pricing;
  if (
    pricing.kind === "afterInspection" ||
    !isStale(pricing.checkedOn, inTwoWeeks, settings)
  ) {
    return [];
  }
  // The first day the card shows "Ask Kwame for today's price"
  const hiddenFrom = isoDay(
    Date.parse(pricing.checkedOn) + (settings.priceStaleAfterDays + 1) * DAY_MS
  );
  const when = isStale(pricing.checkedOn, today, settings)
    ? `hidden since ${hiddenFrom}`
    : `hidden from ${hiddenFrom}`;
  return [`- **${service.name}**: last updated ${pricing.checkedOn}, ${when}`];
});

if (due.length > 0) {
  console.log(
    [
      `These prices stop showing on the site ${settings.priceStaleAfterDays} days after they were last updated. After that, customers see "Ask Kwame for today's price" instead of a number.`,
      "",
      ...due,
      "",
      "To fix: ask Kwame to confirm each price, then update `cedis` and `checkedOn` for that service in `src/data/services.ts`.",
    ].join("\n")
  );
}
