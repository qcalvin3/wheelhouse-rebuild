// Shop details that appear in several places on the page, drawn from the
// settings and stock in services.ts: the opening hours, the storage fee and
// the "Also in stock" list. Each is written once, in the data.
import { settings, stock } from "./data/services";
import type { TimeOfDay, Weekday } from "./data/types";
import { getElement } from "./form-elements";

const WEEK: readonly Weekday[] = [
  "mon",
  "tue",
  "wed",
  "thu",
  "fri",
  "sat",
  "sun",
];
const DAY_NAMES: Record<Weekday, string> = {
  mon: "Monday",
  tue: "Tuesday",
  wed: "Wednesday",
  thu: "Thursday",
  fri: "Friday",
  sat: "Saturday",
  sun: "Sunday",
};

// ["mon", ..., "sat"] reads "Monday to Saturday"; days with gaps are listed
const formatDays = (days: readonly Weekday[]): string => {
  const ordered = WEEK.filter((day) => days.includes(day));
  const first = ordered.at(0);
  const last = ordered.at(-1);
  if (!first || !last) {
    return "";
  }
  const isOneRun =
    ordered.length === WEEK.indexOf(last) - WEEK.indexOf(first) + 1;
  if (isOneRun && ordered.length > 2) {
    return `${DAY_NAMES[first]} to ${DAY_NAMES[last]}`;
  }
  return ordered.map((day) => DAY_NAMES[day]).join(", ");
};

// "08:00" reads "8am", "17:30" reads "5:30pm"
const formatTime = (time: TimeOfDay): string => {
  const [hours = 0, minutes = 0] = time.split(":").map(Number);
  const suffix = hours < 12 ? "am" : "pm";
  const clockHour = hours % 12 === 0 ? 12 : hours % 12;
  const shownMinutes =
    minutes === 0 ? "" : `:${String(minutes).padStart(2, "0")}`;
  return `${clockHour}${shownMinutes}${suffix}`;
};

const openingHours = `${formatDays(settings.openDays)}, ${formatTime(settings.opens)} to ${formatTime(settings.closes)}`;

for (const slot of document.querySelectorAll("[data-opening-hours]")) {
  slot.textContent = openingHours;
}

for (const slot of document.querySelectorAll("[data-storage-fee]")) {
  slot.textContent = String(settings.storageFeeCedisPerDay);
}

getElement<HTMLUListElement>("#stock-list").replaceChildren(
  ...stock.map((item) => {
    const line = document.createElement("li");
    line.textContent = item.name;
    return line;
  })
);
