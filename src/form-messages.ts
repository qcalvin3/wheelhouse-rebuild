// Telling the customer what happened: the sending state, the failure panel
// with its WhatsApp fallback, and the "Sent" confirmation
import {
  requestForm,
  fields,
  failureBox,
  sendButton,
  whatsAppButton,
  sendingNote,
  sentView,
  sentTitle,
  sendAnotherButton,
  state,
  formText,
  getElement,
} from "./form-elements";
import { jobDetails, type JobDetail } from "./job";
import { pickedJob } from "./price-line";
import { fillFromSaved } from "./returning-customers";
import { serviceNameFor } from "./service-options";

const WHATSAPP_NUMBER = "233244000001";

// The reply choices are the radio buttons' values in index.html
type Reply = "WhatsApp" | "SMS" | "Phone call";

// How each reply method reads in the summary
const REPLY_LABELS: Record<Reply, string> = {
  WhatsApp: "WhatsApp",
  SMS: "Text message (SMS)",
  "Phone call": "Phone call",
};
const isReply = (value: string): value is Reply => value in REPLY_LABELS;

// What the "Sent" view shows: what was really sent, not what's in the form now
export type SentSummary = {
  reference: string;
  service: string;
  details: readonly JobDetail[]; // improvement C: the bike and price shown
  reply: string;
  dropoff: string;
};

// Everything the customer typed, as one readable message for WhatsApp
export const buildSummary = (): string => {
  const data = new FormData(requestForm);
  const lines = [
    "Hi Kwame, I'd like to request a repair.",
    `Name: ${formText(data, "name")}`,
    `Phone: ${formText(data, "phone")}`,
    `Service: ${serviceNameFor(formText(data, "service"))}`,
    // Improvement C: the bike and the price the customer was shown
    ...jobDetails(pickedJob()).map(({ label, value }) => `${label}: ${value}`),
    `Problem: ${formText(data, "message")}`,
    `Reference: ${state.reference}`,
  ];
  const dropoff = formText(data, "dropoff");
  if (dropoff) {
    lines.push(`Drop-off day: ${dropoff}`);
  }
  lines.push(`Please reply: ${formText(data, "reply")}`);
  // Leave out details the customer didn't fill in
  return lines.filter((line) => !line.endsWith(": ")).join("\n");
};

// The WhatsApp message is rebuilt from the form each time, so edits made
// after a failed send are in it too
const updateWhatsAppLink = (): void => {
  whatsAppButton.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSummary())}`;
};

// "2026-12-05" becomes "Saturday 5 December"
const formatDay = (value: string): string => {
  const [year = 0, month = 1, day = 1] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// Alert icon: a circle with "!", drawn as shapes and hidden from screen readers
const makeAlertIcon = (): SVGSVGElement => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("focusable", "false");
  svg.classList.add("failure-icon");
  svg.innerHTML =
    '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<path d="M12 7v6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
    '<circle cx="12" cy="17" r="1.4" fill="currentColor"/>';
  return svg;
};

export const hideFailure = (): void => {
  failureBox.replaceChildren();
  whatsAppButton.hidden = true;
  whatsAppButton.removeAttribute("href");
};

// A brand-new panel every time, so its rise-and-shake plays once per failure
export const showFailed = (): void => {
  const panel = document.createElement("div");
  panel.className = "failure-panel";
  const title = document.createElement("p");
  title.className = "failure-title";
  title.textContent = "We couldn't send your request";
  const text = document.createElement("p");
  text.textContent =
    "Your details haven't been lost. Please try again or contact Kwame directly on WhatsApp.";
  panel.append(makeAlertIcon(), title, text);
  failureBox.replaceChildren(panel);

  updateWhatsAppLink();
  whatsAppButton.hidden = false;
  sendButton.textContent = "Try again";
  // role="alert" on #form-failure reads the panel out once. Focus goes to
  // "Try again" rather than the panel, so it isn't read a second time
  sendButton.focus();
};

// While sending: spinner + words, button locked, note underneath
export const setSending = (sending: boolean): void => {
  state.isSending = sending;
  sendButton.disabled = sending;
  sendingNote.hidden = !sending;
  if (sending) {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    sendButton.replaceChildren(spinner, "Sending your request…");
  }
};

// Swap the form for the confirmation view, filled with what was really sent
export const showSent = (sent: SentSummary): void => {
  getElement("#sent-reference", sentView).textContent = sent.reference;
  getElement("#sent-service", sentView).textContent = sent.service;
  // Improvement C: a row is only shown when the request has that detail
  const detail = (key: JobDetail["key"]): string =>
    sent.details.find((item) => item.key === key)?.value ?? "";
  getElement("#sent-bike", sentView).textContent = detail("bike");
  getElement<HTMLElement>("#sent-bike-row", sentView).hidden = !detail("bike");
  getElement("#sent-price", sentView).textContent = detail("price shown");
  getElement<HTMLElement>("#sent-price-row", sentView).hidden =
    !detail("price shown");
  getElement("#sent-reply", sentView).textContent = isReply(sent.reply)
    ? REPLY_LABELS[sent.reply]
    : sent.reply;
  getElement<HTMLElement>("#sent-dropoff-row", sentView).hidden = !sent.dropoff;
  if (sent.dropoff) {
    getElement("#sent-dropoff", sentView).textContent = formatDay(sent.dropoff);
  }
  requestForm.hidden = true;
  sentView.hidden = false;
  // Read out straight away, and keyboard users start from here
  sentTitle.focus();
};

requestForm.addEventListener("input", () => {
  if (!whatsAppButton.hidden) {
    updateWhatsAppLink();
  }
});

// "Send another request": back to an empty form, starting at the first field
sendAnotherButton.addEventListener("click", () => {
  sentView.hidden = true;
  requestForm.hidden = false;
  // A returning customer starts at Service; a new one at their name
  const returning = fillFromSaved();
  (returning ? fields.service : fields.name).focus();
});
