// Checking the form before sending: one rule per field, errors shown under
// each field, and focus moved to the first one that needs fixing.
import {
  errorLines,
  FIELD_NAMES,
  fields,
  isFieldName,
  requestForm,
  type FieldName,
} from "./form-elements";

// Ghana mobile numbers: 0 + 9 digits, or 233 / +233 + 9 digits
const GHANA_PHONE = /^(?:0|\+?233)\d{9}$/;

// Today's date as YYYY-MM-DD on the customer's own clock
const todayText = (): string => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

// Drop-off day is optional, but it can't be in the past or a Sunday
const checkDay = (value: string): string => {
  if (value === "") {
    return "";
  }
  if (value < todayText()) {
    return "Pick today or a later day";
  }
  // "T00:00" with no zone means midnight on the customer's own clock
  if (new Date(`${value}T00:00`).getDay() === 0) {
    return "We're closed on Sundays. Pick Monday to Saturday.";
  }
  return "";
};

// The message for one field, or "" if it's fine.
// trim() removes spaces at both ends, so spaces only counts as empty.
export const checkField = (name: FieldName): string => {
  const value = fields[name].value.trim();
  switch (name) {
    case "name":
      return value ? "" : "Enter your name";
    case "phone":
      return GHANA_PHONE.test(value.replace(/[\s-]/g, ""))
        ? ""
        : "Enter a Ghana phone number, like 024 400 0001";
    case "service":
      return value ? "" : "Choose a service";
    case "bike":
      // Only asked for brakes and gears; for anything else it's switched off
      if (fields.bike.disabled) {
        return "";
      }
      return value ? "" : "Choose the kind of bike";
    case "message":
      return value ? "" : "Tell Kwame what's wrong with the bike";
    case "dropoff":
      // A half-typed date reads as "" but the browser flags it as badInput,
      // so it isn't let through as "no day chosen"
      if (fields.dropoff.validity.badInput) {
        return "Finish the date, or clear it";
      }
      return checkDay(value);
    default: {
      const missed: never = name; // a new field stops the build here
      return missed;
    }
  }
};

// Show an error: "!" plus the words (never colour alone), and mark the
// field invalid so screen readers say so and the CSS draws the red border
export const showError = (name: FieldName, message: string): void => {
  const mark = document.createElement("span");
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "!";
  errorLines[name].replaceChildren(mark, ` ${message}`);
  fields[name].setAttribute("aria-invalid", "true");
};

export const clearError = (name: FieldName): void => {
  errorLines[name].replaceChildren();
  fields[name].removeAttribute("aria-invalid");
};

// Check every field, show what's wrong, and move focus to the first
// wrong field. Returns true when everything is fine.
export const checkForm = (): boolean => {
  let firstWrong: FieldName | null = null;
  for (const name of FIELD_NAMES) {
    const message = checkField(name);
    if (message) {
      showError(name, message);
      firstWrong ??= name;
    } else {
      clearError(name);
    }
  }
  if (firstWrong) {
    fields[firstWrong].focus();
  }
  return firstWrong === null;
};

export const setUpChecks = (): void => {
  // Our own messages under each field replace the browser's pop-ups.
  // Without JavaScript, the "required" attributes still stop an empty form.
  requestForm.noValidate = true;

  // The date picker greys out days before today
  fields.dropoff.min = todayText();

  // Clear a field's error as soon as the customer fixes it. The event can
  // come from any control in the form, so only our five fields count
  requestForm.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !isFieldName(target.id)) {
      return;
    }
    if (
      target.getAttribute("aria-invalid") === "true" &&
      !checkField(target.id)
    ) {
      clearError(target.id);
    }
  });
};
