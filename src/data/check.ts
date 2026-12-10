// Rules the types can't express: empty or placeholder text, prices that
// aren't whole numbers above 0, and dates or times that don't exist.
// checkData returns every problem it finds; an empty list means all is well.
import type {
  IsoDate,
  Pricing,
  Service,
  ServiceTable,
  ShopSettings,
  TimeOfDay,
} from "./types";

const PLACEHOLDERS = ["...", "todo", "tbc"];
const MIN_EXPLANATION_LENGTH = 40;

// Something real is written: not "", not spaces, not "..." or "TODO"
const isFilledIn = (text: string): boolean => {
  const trimmed = text.trim();
  return trimmed !== "" && !PLACEHOLDERS.includes(trimmed.toLowerCase());
};

// Rules out 0, -5 and 59.5
const isWholeAboveZero = (value: number): boolean =>
  Number.isInteger(value) && value > 0;

// Exactly "2026-12-10", and a day that exists ("2026-02-30" does not)
const isRealDate = (date: IsoDate): boolean => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) && parsed.toISOString().startsWith(date)
  );
};

// "17:30" becomes 1050 minutes after midnight; anything else becomes NaN
const minutesOf = (time: TimeOfDay): number => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  return match ? Number(match[1]) * 60 + Number(match[2]) : NaN;
};

const checkPricing = (pricing: Pricing, today: IsoDate): string[] => {
  switch (pricing.kind) {
    case "fixed":
    case "dependsOnBike": {
      const problems: string[] = [];
      const prices =
        pricing.kind === "fixed"
          ? [pricing.cedis]
          : Object.values(pricing.cedis);
      if (!prices.every(isWholeAboveZero)) {
        problems.push("every price must be a whole number above 0");
      }
      if (!isRealDate(pricing.checkedOn) || pricing.checkedOn > today) {
        problems.push(`checkedOn ${pricing.checkedOn} is not a real past date`);
      }
      return problems;
    }
    case "afterInspection":
      return []; // no price and no date to check
    default: {
      const missed: never = pricing; // a fourth kind stops the build here
      return missed;
    }
  }
};

const checkService = (service: Service, today: IsoDate): string[] => {
  const problems: string[] = [];
  const texts = {
    name: service.name,
    summary: service.summary,
    explanation: service.explanation,
    "photo alt text": service.photo.alt,
  };
  for (const [field, text] of Object.entries(texts)) {
    if (!isFilledIn(text)) {
      problems.push(`${field} is empty or a placeholder`);
    }
  }
  if (service.explanation.trim().length < MIN_EXPLANATION_LENGTH) {
    problems.push(`explanation is under ${MIN_EXPLANATION_LENGTH} characters`);
  }
  if (![service.photo.width, service.photo.height].every(isWholeAboveZero)) {
    problems.push("photo width and height must be whole numbers above 0");
  }
  problems.push(...checkPricing(service.pricing, today));
  return problems.map((problem) => `${service.id}: ${problem}`);
};

const checkSettings = (settings: ShopSettings): string[] => {
  const problems: string[] = [];
  if (!isWholeAboveZero(settings.storageFeeCedisPerDay)) {
    problems.push("storage fee must be a whole number above 0");
  }
  if (!isWholeAboveZero(settings.priceStaleAfterDays)) {
    problems.push("priceStaleAfterDays must be a whole number above 0");
  }
  if (settings.openDays.length === 0) {
    problems.push("the shop must be open at least one day");
  }
  if (new Set(settings.openDays).size !== settings.openDays.length) {
    problems.push("openDays lists a day twice");
  }
  const opens = minutesOf(settings.opens);
  const closes = minutesOf(settings.closes);
  if (Number.isNaN(opens) || Number.isNaN(closes)) {
    problems.push("opens and closes must look like 08:00");
  } else if (opens >= closes) {
    problems.push("opens must be earlier than closes");
  }
  return problems.map((problem) => `settings: ${problem}`);
};

export const checkData = (
  services: ServiceTable,
  settings: ShopSettings,
  today: IsoDate
): string[] => [
  ...Object.values(services).flatMap((service) => checkService(service, today)),
  ...checkSettings(settings),
];
