// Checking the form before sending: one rule per field, errors shown under
// each field, and focus moved to the first one that needs fixing.
import { fields, requestForm } from "./form-elements.js";

// Ghana mobile numbers: 0 + 9 digits, or 233 / +233 + 9 digits
const GHANA_PHONE = /^(?:0|\+?233)\d{9}$/;

// Today's date as YYYY-MM-DD on the customer's own clock
const todayText = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
};

// Drop-off day is optional, but it can't be in the past or a Sunday
const checkDay = (value) => {
  if (value === "") {
    return "";
  }
  if (value < todayText()) {
    return "Pick today or a later day";
  }
  const [year, month, day] = value.split("-").map(Number);
  if (new Date(year, month - 1, day).getDay() === 0) {
    return "We're closed on Sundays. Pick Monday to Saturday.";
  }
  return "";
};

// The message for one field, or "" if it's fine.
// trim() removes spaces at both ends, so spaces only counts as empty.
export const checkField = (field) => {
  const value = field.value.trim();
  switch (field.id) {
    case "name":
      return value ? "" : "Enter your name";
    case "phone":
      return GHANA_PHONE.test(value.replace(/[\s-]/g, ""))
        ? ""
        : "Enter a Ghana phone number, like 024 400 0001";
    case "service":
      return value ? "" : "Choose a service";
    case "message":
      return value ? "" : "Tell Kwame what's wrong with the bike";
    case "dropoff":
      // A half-typed date reads as "" but the browser flags it as badInput,
      // so it isn't let through as "no day chosen"
      if (field.validity.badInput) {
        return "Finish the date, or clear it";
      }
      return checkDay(value);
    default:
      return "";
  }
};

// Show an error: "!" plus the words (never colour alone), and mark the
// field invalid so screen readers say so and the CSS draws the red border
export const showError = (field, message) => {
  const errorLine = requestForm.querySelector(`#${field.id}-error`);
  const mark = document.createElement("span");
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "!";
  errorLine.replaceChildren(mark, ` ${message}`);
  field.setAttribute("aria-invalid", "true");
};

export const clearError = (field) => {
  requestForm.querySelector(`#${field.id}-error`).replaceChildren();
  field.removeAttribute("aria-invalid");
};

// Check every field, show what's wrong, and move focus to the first
// wrong field. Returns true when everything is fine.
export const checkForm = () => {
  let firstWrong = null;
  for (const field of Object.values(fields)) {
    const message = checkField(field);
    if (message) {
      showError(field, message);
      firstWrong ??= field;
    } else {
      clearError(field);
    }
  }
  if (firstWrong) {
    firstWrong.focus();
  }
  return firstWrong === null;
};

export const setUpChecks = () => {
  // Our own messages under each field replace the browser's pop-ups.
  // Without JavaScript, the "required" attributes still stop an empty form.
  requestForm.noValidate = true;

  // The date picker greys out days before today
  fields.dropoff.min = todayText();

  // Clear a field's error as soon as the customer fixes it
  requestForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field.getAttribute("aria-invalid") === "true" && !checkField(field)) {
      clearError(field);
    }
  });
};
