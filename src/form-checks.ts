// Checking the request form before sending: one message per field,
// shown under the field, with focus moved to the first one that's wrong
import { requestForm, fields, getElement } from "./form-elements";
import type { Field, FieldId } from "./form-elements";

// Ghana mobile numbers: 0 + 9 digits, or 233 / +233 + 9 digits
const GHANA_PHONE = /^(?:0|\+?233)\d{9}$/;

// "Brakes" alone doesn't tell Kwame much. Runs of spaces count as one,
// so a short word padded with spaces doesn't get through
const MESSAGE_MIN = 14;

// True for the ids the form checks, so the switch below can cover every one
// hasOwn, not "in", so inherited names such as "constructor" don't count
const isFieldId = (id: string): id is FieldId => Object.hasOwn(fields, id);

// The message for one field, or "" if it's fine.
// trim() only removes spaces at the start and end. A message of only spaces
// becomes "", which the empty checks below then reject.
export const checkField = (field: Field): string => {
  const value = field.value.trim();
  const id = field.id;
  if (!isFieldId(id)) {
    return "";
  }
  switch (id) {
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
      if (!value) {
        return "Tell Kwame what's wrong with the bike";
      }
      return value.replace(/\s+/g, " ").length < MESSAGE_MIN
        ? "Add a little more detail, like the example above"
        : "";
    case "dropoff":
      // The list only holds open days, and "Not sure yet" is allowed
      return "";
    default: {
      // A field added to the form but not to this switch stops the build here
      const missed: never = id;
      return missed;
    }
  }
};

// Show an error: "!" plus the words (never colour alone), and mark the
// field invalid so screen readers say so and the CSS draws the red border
export const showError = (field: Field, message: string): void => {
  const errorLine = getElement<HTMLElement>(`#${field.id}-error`, requestForm);
  const mark = document.createElement("span");
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "!";
  errorLine.replaceChildren(mark, ` ${message}`);
  field.setAttribute("aria-invalid", "true");
};

export const clearError = (field: Field): void => {
  getElement<HTMLElement>(`#${field.id}-error`, requestForm).replaceChildren();
  field.removeAttribute("aria-invalid");
};

// Check every field, show what's wrong, and move focus to the first
// wrong field. Returns true when everything is fine.
export const checkForm = (): boolean => {
  let firstWrong: Field | null = null;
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

// Our own messages under each field replace the browser's pop-ups.
// Without JavaScript, the "required" attributes still stop an empty form.
requestForm.noValidate = true;

// Clear a field's error as soon as the customer fixes it. The input event can
// come from any control in the form, so only the checked fields are looked at
requestForm.addEventListener("input", (event) => {
  const field = Object.values(fields).find((f) => f === event.target);
  if (field?.getAttribute("aria-invalid") === "true" && !checkField(field)) {
    clearError(field);
  }
});
