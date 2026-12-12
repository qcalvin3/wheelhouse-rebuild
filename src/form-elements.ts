// The request form's elements, shared by the form files.

// Finds an element the form can't work without. If the page is missing one,
// the form scripts stop here with a clear message instead of failing later
export function getElement<T extends Element>(
  selector: string,
  root: ParentNode = document
): T {
  const element = root.querySelector<T>(selector);
  if (!element) {
    throw new Error(`The page is missing ${selector}`);
  }
  return element;
}

export const requestForm = getElement<HTMLFormElement>("#request-form");

export const fields = {
  name: getElement<HTMLInputElement>("#name", requestForm),
  phone: getElement<HTMLInputElement>("#phone", requestForm),
  service: getElement<HTMLSelectElement>("#service", requestForm),
  bike: getElement<HTMLSelectElement>("#bike", requestForm),
  message: getElement<HTMLTextAreaElement>("#message", requestForm),
  dropoff: getElement<HTMLSelectElement>("#dropoff", requestForm),
};

// "name" | "phone" | "service" | "bike" | "message" | "dropoff"
export type FieldId = keyof typeof fields;
export type Field = (typeof fields)[FieldId];

// Improvement C: the bike field's wrapper and the price line
export const bikeField = getElement<HTMLElement>("#bike-field", requestForm);
export const priceLine = getElement<HTMLElement>("#price-line", requestForm);

export const failureBox = getElement<HTMLElement>("#form-failure", requestForm);
export const sendButton = getElement<HTMLButtonElement>(
  'button[type="submit"]',
  requestForm
);
export const whatsAppButton = getElement<HTMLAnchorElement>(
  "#whatsapp-fallback",
  requestForm
);
export const sendingNote = getElement<HTMLElement>(
  "#sending-note",
  requestForm
);
export const sentView = getElement<HTMLElement>("#request-sent");
export const sentTitle = getElement<HTMLElement>("#request-sent-title");
export const sendAnotherButton = getElement<HTMLButtonElement>("#send-another");

// Shared between files: the current attempt's reference (so the email,
// "Sent" and the WhatsApp fallback all carry the same one), and whether a
// send is under way
export const state: { reference: string; isSending: boolean } = {
  reference: "",
  isSending: false,
};

// A form value as trimmed text. FormData can also hold a File, or nothing
// when the field is missing, and both count as empty here
export function formText(data: FormData, key: string): string {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
}
