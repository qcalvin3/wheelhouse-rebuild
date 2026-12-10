// Remembering returning customers: after a CONFIRMED send, the customer's name
// and phone are kept on their own device (localStorage), so a repeat request
// starts filled in. Nothing else is saved: not the problem, the service or the day.
import { requestForm, fields } from "./form-elements.js";

const STORAGE_KEY = "wheelhouse-customer";
const returningNote = requestForm?.querySelector("#returning-note");
const returningName = requestForm?.querySelector("#returning-name");
const clearDetailsButton = requestForm?.querySelector("#clear-details");

// Storage can be blocked (private browsing, full storage, strict settings).
// Every read and write is wrapped, so if it fails the form works as normal.
const loadCustomer = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      saved &&
      typeof saved.name === "string" &&
      typeof saved.phone === "string"
    ) {
      return saved;
    }
  } catch {
    // Blocked or unreadable: treat them as a new customer
  }
  return null;
};

export const saveCustomer = ({ name, phone }) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, phone }));
  } catch {
    // Blocked: nothing is remembered, and nothing breaks
  }
};

const forgetCustomer = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Blocked: there was nothing saved to remove
  }
};

// Fill name and phone only when both boxes are empty, so we never overwrite
// what someone typed. Returns true when a returning customer was filled in.
export const fillFromSaved = () => {
  const saved = loadCustomer();
  if (!saved || fields.name.value || fields.phone.value) {
    returningNote.hidden = true;
    return false;
  }
  fields.name.value = saved.name;
  fields.phone.value = saved.phone;
  // textContent: a saved name is only ever shown as text, never run as code
  returningName.textContent = saved.name;
  returningNote.hidden = false;
  return true;
};

if (requestForm) {
  // "Not you? Clear my details": forget them for good on this device
  clearDetailsButton.addEventListener("click", () => {
    forgetCustomer();
    fields.name.value = "";
    fields.phone.value = "";
    returningNote.hidden = true;
    fields.name.focus();
  });

  // A changed name means it may be someone else: stop welcoming the saved
  // customer, and clear their number if it is still the one we filled in
  fields.name.addEventListener("input", () => {
    if (returningNote.hidden) return;
    returningNote.hidden = true;
    const saved = loadCustomer();
    if (saved && fields.phone.value === saved.phone) {
      fields.phone.value = "";
    }
  });

  fillFromSaved();
}
