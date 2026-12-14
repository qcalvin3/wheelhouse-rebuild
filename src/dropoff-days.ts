// The drop-off day list: the next 14 days the shop is open, taken from the
// shop settings, so a closed day can never be picked. Dates are worked out in
// Ghana time, which is UTC all year round (no summer time).
import { settings } from "./data/services";
import type { Weekday } from "./data/types";
import { fields } from "./form-elements";

const DAYS_SHOWN = 14;

// getUTCDay() numbers the week from Sunday (0) to Saturday (6)
const WEEKDAYS = [
  "sun",
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
] as const satisfies readonly Weekday[];

const isOpen = (day: Date): boolean => {
  const weekday = WEEKDAYS[day.getUTCDay()];
  return weekday !== undefined && settings.openDays.includes(weekday);
};

// The next open days, starting today if the shop hasn't closed yet.
// The loop stops after 8 weeks, so an empty openDays can't hang the page
export const nextOpenDays = (now: Date): Date[] => {
  const day = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  const timeNow = now.toISOString().slice(11, 16); // "HH:MM"
  if (timeNow >= settings.closes) {
    day.setUTCDate(day.getUTCDate() + 1);
  }
  const days: Date[] = [];
  for (let tries = 0; days.length < DAYS_SHOWN && tries < 56; tries++) {
    if (isOpen(day)) {
      days.push(new Date(day));
    }
    day.setUTCDate(day.getUTCDate() + 1);
  }
  return days;
};

// "Monday 14 December"
const dayName = (day: Date): string =>
  day.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });

// Each option's value is the date as YYYY-MM-DD, the same text the old date
// picker sent, so Kwame's email and the "Sent" view don't change
fields.dropoff.append(
  new Option("Not sure yet", ""),
  ...nextOpenDays(new Date()).map(
    (day) => new Option(dayName(day), day.toISOString().slice(0, 10))
  )
);
