// The shop's other facts, drawn from settings and stock in
// src/data/services.ts: opening hours (five places on the page), the
// overnight storage fee and the "Also in stock" list. Each is written once.
import { settings, stock } from "./data/services";
import type { TimeOfDay, Weekday } from "./data/types";

// The week in order. Record: every Weekday must have a name here
const DAY_NAMES: Readonly<Record<Weekday, string>> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};
const WEEK: readonly Weekday[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
];

// ["mon", …, "sat"] reads "Monday to Saturday"; days with gaps are listed,
// like "Monday, Wednesday and Friday"
const formatDays = (days: readonly Weekday[]): string => {
  const open = WEEK.filter((day) => days.includes(day));
  const first = open.at(0);
  const last = open.at(-1);
  if (!first || !last) {
    return "";
  }
  const noGaps = WEEK.indexOf(last) - WEEK.indexOf(first) + 1 === open.length;
  if (noGaps && open.length > 2) {
    return `${DAY_NAMES[first]} to ${DAY_NAMES[last]}`;
  }
  const names = open.map((day) => DAY_NAMES[day]);
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names.at(-1) ?? ""}`
    : names.join("");
};

// "08:00" reads "8am", "17:30" reads "5:30pm", "12:00" reads "12pm"
const formatTime = (time: TimeOfDay): string => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const suffix = hours < 12 ? "am" : "pm";
  const hour = hours % 12 === 0 ? 12 : hours % 12;
  const shownMinutes =
    minutes === 0 ? "" : `:${String(minutes).padStart(2, "0")}`;
  return `${hour}${shownMinutes}${suffix}`;
};

export const openingHours = (): string =>
  `${formatDays(settings.openDays)}, ${formatTime(settings.opens)} to ${formatTime(settings.closes)}`;

export const fillShopFacts = (): void => {
  const hours = openingHours();
  for (const slot of document.querySelectorAll("[data-opening-hours]")) {
    slot.textContent = hours;
  }
  for (const slot of document.querySelectorAll("[data-storage-fee]")) {
    slot.textContent = `GH₵ ${settings.storageFeeCedisPerDay}`;
  }
  document.querySelector("#stock-list")?.replaceChildren(
    ...stock.map((item) => {
      const line = document.createElement("li");
      line.textContent = item.name;
      return line;
    })
  );
  // These sentences start hidden in the HTML, so without JavaScript nobody
  // reads "Open ." or "a storage fee of per day"; now they are complete
  for (const sentence of document.querySelectorAll("[data-needs-js]")) {
    if (sentence instanceof HTMLElement) {
      sentence.hidden = false;
    }
  }
};
