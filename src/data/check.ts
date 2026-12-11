// Checks the data for what its types can't: empty or placeholder text, prices
// that aren't whole positive numbers, dates that don't exist, and impossible settings.
// Returns a list of problems in plain words; an empty list means the data is fine.
import type {
  IsoDate,
  Pricing,
  Service,
  ServiceTable,
  ShopSettings,
  TimeOfDay,
} from "./types";

const PLACEHOLDERS = ["...", "todo", "tbc", "tbd", "lorem"];
const MIN_EXPLANATION_LENGTH = 40;

const isWholePositive = (value: number): boolean =>
  Number.isInteger(value) && value > 0;

function checkText(where: string, value: string, problems: string[]): void {
  const text = value.trim();
  if (text === "") {
    problems.push(`${where} is empty`);
  } else if (PLACEHOLDERS.some((word) => text.toLowerCase().includes(word))) {
    problems.push(`${where} still has placeholder text: "${text}"`);
  }
}

// A real calendar date: "2026-02-30" parses as a date in some browsers, so the
// parts are compared after the round trip
export function isRealDate(value: string): boolean {
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function checkDate(
  where: string,
  value: IsoDate,
  today: IsoDate,
  problems: string[]
): void {
  if (!isRealDate(value)) {
    problems.push(`${where} is not a real date: "${value}"`);
  } else if (value > today) {
    problems.push(`${where} is in the future: "${value}"`);
  }
}

function minutesOf(time: TimeOfDay): number | null {
  const match = /^(\d{2}):(\d{2})$/.exec(time);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  return hours < 24 && minutes < 60 ? hours * 60 + minutes : null;
}

function checkPricing(
  where: string,
  pricing: Pricing,
  today: IsoDate,
  problems: string[]
): void {
  switch (pricing.kind) {
    case "fixed":
      // An unconfirmed price has no number or date to check
      if (pricing.checkedOn === "not confirmed") return;
      if (!isWholePositive(pricing.cedis)) {
        problems.push(
          `${where} price must be a whole number above 0: ${pricing.cedis}`
        );
      }
      checkDate(`${where} checkedOn`, pricing.checkedOn, today, problems);
      return;
    case "dependsOnBike":
      if (pricing.checkedOn === "not confirmed") return;
      for (const [bike, cedis] of Object.entries(pricing.cedis)) {
        if (!isWholePositive(cedis)) {
          problems.push(
            `${where} ${bike} price must be a whole number above 0: ${cedis}`
          );
        }
      }
      checkDate(`${where} checkedOn`, pricing.checkedOn, today, problems);
      return;
    case "afterInspection":
      return;
    default: {
      const missed: never = pricing;
      problems.push(
        `${where} has an unknown kind of pricing: ${JSON.stringify(missed)}`
      );
    }
  }
}

function checkService(
  service: Service,
  today: IsoDate,
  problems: string[]
): void {
  const where = `Service "${service.id}"`;
  checkText(`${where} name`, service.name, problems);
  checkText(`${where} summary`, service.summary, problems);
  checkText(`${where} explanation`, service.explanation, problems);
  checkText(`${where} photo alt text`, service.photo.alt, problems);
  if (service.explanation.trim().length < MIN_EXPLANATION_LENGTH) {
    problems.push(
      `${where} explanation is shorter than ${MIN_EXPLANATION_LENGTH} characters`
    );
  }
  if (
    !isWholePositive(service.photo.width) ||
    !isWholePositive(service.photo.height)
  ) {
    problems.push(
      `${where} photo width and height must be whole numbers above 0`
    );
  }
  checkPricing(where, service.pricing, today, problems);
}

function checkSettings(settings: ShopSettings, problems: string[]): void {
  if (settings.openDays.length === 0) {
    problems.push("Settings: openDays has no days");
  }
  if (new Set(settings.openDays).size !== settings.openDays.length) {
    problems.push("Settings: openDays lists a day twice");
  }
  if (!isWholePositive(settings.storageFeeCedisPerDay)) {
    problems.push(
      "Settings: storageFeeCedisPerDay must be a whole number above 0"
    );
  }
  if (!isWholePositive(settings.priceStaleAfterDays)) {
    problems.push(
      "Settings: priceStaleAfterDays must be a whole number above 0"
    );
  }
  const opens = minutesOf(settings.opens);
  const closes = minutesOf(settings.closes);
  if (opens === null || closes === null) {
    problems.push(
      `Settings: opens and closes must be times like "08:00": "${settings.opens}", "${settings.closes}"`
    );
  } else if (opens >= closes) {
    problems.push("Settings: opens must be earlier than closes");
  }
}

export function checkData(
  services: ServiceTable,
  settings: ShopSettings,
  today: IsoDate
): string[] {
  const problems: string[] = [];
  for (const service of Object.values(services)) {
    checkService(service, today, problems);
  }
  checkSettings(settings, problems);
  return problems;
}
