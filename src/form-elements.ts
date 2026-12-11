// Every element the request form scripts use, looked up once and shared.

// Finds one element and checks it is the kind the code expects, so the
// other files can use it without null checks. If the page ever loses one,
// this stops with a message naming it, and the form falls back to sending
// the way it does without JavaScript.
const find = <T extends Element>(selector: string, kind: new () => T): T => {
  const element = document.querySelector(selector);
  if (!(element instanceof kind)) {
    throw new Error(`Wheelhouse: ${selector} is missing or not a ${kind.name}`);
  }
  return element;
};

export const requestForm = find("#request-form", HTMLFormElement);

// The fields the checks look at, in the order they appear on the page
export const FIELD_NAMES = [
  "name",
  "phone",
  "service",
  "bike",
  "message",
  "dropoff",
] as const;
export type FieldName = (typeof FIELD_NAMES)[number];

// For a string from the page (an element's id), "is this one of our fields?"
export const isFieldName = (id: string): id is FieldName =>
  FIELD_NAMES.some((name) => name === id);

// satisfies: every FieldName must be here, and each keeps its exact element
// type (service stays a <select>, message a <textarea>)
export const fields = {
  name: find("#name", HTMLInputElement),
  phone: find("#phone", HTMLInputElement),
  service: find("#service", HTMLSelectElement),
  bike: find("#bike", HTMLSelectElement),
  message: find("#message", HTMLTextAreaElement),
  dropoff: find("#dropoff", HTMLInputElement),
} satisfies Record<FieldName, HTMLElement>;

// The error line under each field
export const errorLines = {
  name: find("#name-error", HTMLElement),
  phone: find("#phone-error", HTMLElement),
  service: find("#service-error", HTMLElement),
  bike: find("#bike-error", HTMLElement),
  message: find("#message-error", HTMLElement),
  dropoff: find("#dropoff-error", HTMLElement),
} satisfies Record<FieldName, HTMLElement>;

// The current text of a form control, by its name ("" when nothing is there).
// FormData can also hold files, so anything that isn't text counts as empty
export const formValue = (name: string): string => {
  const value = new FormData(requestForm).get(name);
  return typeof value === "string" ? value : "";
};

// Improvement C: the bike-type field's wrapper and the price line
export const bikeField = find("#bike-field", HTMLElement);
export const priceLine = find("#price-line", HTMLElement);

// Sending and the messages around it
export const sendButton = find(
  '#request-form button[type="submit"]',
  HTMLButtonElement
);
export const sendingNote = find("#sending-note", HTMLElement);
export const failureBox = find("#form-failure", HTMLElement);
export const whatsAppButton = find("#whatsapp-fallback", HTMLAnchorElement);
export const smsButton = find("#send-sms", HTMLButtonElement);

// The confirmation shown after a confirmed send
export const sentView = find("#request-sent", HTMLElement);
export const sentTitle = find("#request-sent-title", HTMLElement);
export const sentReference = find("#sent-reference", HTMLElement);
export const sentService = find("#sent-service", HTMLElement);
export const sentBikeRow = find("#sent-bike-row", HTMLElement);
export const sentBike = find("#sent-bike", HTMLElement);
export const sentPriceRow = find("#sent-price-row", HTMLElement);
export const sentPrice = find("#sent-price", HTMLElement);
export const sentReply = find("#sent-reply", HTMLElement);
export const sentDropoffRow = find("#sent-dropoff-row", HTMLElement);
export const sentDropoff = find("#sent-dropoff", HTMLElement);
export const sendAnotherButton = find("#send-another", HTMLButtonElement);

// The returning-customer banner
export const returningNote = find("#returning-note", HTMLElement);
export const returningName = find("#returning-name", HTMLElement);
export const clearDetailsButton = find("#clear-details", HTMLButtonElement);
