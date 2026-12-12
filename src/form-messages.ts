// What the customer sees around a send: the summary used for WhatsApp and
// text messages, the "couldn't send" panel, and the "Sent" confirmation.
import {
  failureBox,
  fields,
  formValue,
  requestForm,
  sendAnotherButton,
  sendButton,
  sentDropoff,
  sentDropoffRow,
  sentReference,
  sentReply,
  sentService,
  sentTitle,
  sentView,
  sentBike,
  sentBikeRow,
  sentPrice,
  sentPriceRow,
  whatsAppButton,
} from "./form-elements";
import { jobDetails, type JobDetail } from "./job";
import { pickedJob } from "./price-line";
import { currentReference } from "./reference";
import { serviceNameFor } from "./service-options";
import { fillFromSaved } from "./returning-customers";

const WHATSAPP_NUMBER = "233244000001";

// The three reply methods the form offers, and how each reads in the summary.
// Record: a reply method added to the type must get a label here too
type Reply = "WhatsApp" | "SMS" | "Phone call";
const REPLY_LABELS: Readonly<Record<Reply, string>> = {
  WhatsApp: "WhatsApp",
  SMS: "Text message (SMS)",
  "Phone call": "Phone call",
};
const isReply = (value: string): value is Reply =>
  Object.hasOwn(REPLY_LABELS, value);

// What the "Sent" view shows: the request as it was actually sent
export type SentRequest = {
  readonly reference: string;
  readonly service: string;
  readonly details: readonly JobDetail[]; // the bike and price shown, if any
  readonly reply: string;
  readonly dropoff: string;
};

// Everything the customer typed, as one readable message for WhatsApp
export const buildSummary = (): string => {
  const lines = [
    "Hi Kwame, I'd like to request a repair.",
    `Name: ${formValue("name").trim()}`,
    `Phone: ${formValue("phone").trim()}`,
    `Service: ${serviceNameFor(formValue("service"))}`,
    // Improvement C: the bike and the price the customer was shown
    ...jobDetails(pickedJob()).map(({ label, value }) => `${label}: ${value}`),
    `Problem: ${formValue("message").trim()}`,
    `Reference: ${currentReference()}`,
  ];
  if (formValue("dropoff")) {
    lines.push(`Drop-off day: ${formValue("dropoff")}`);
  }
  lines.push(`Please reply: ${formValue("reply")}`);
  // Leave out details the customer didn't fill in
  return lines.filter((line) => !line.endsWith(": ")).join("\n");
};

// "2026-12-05" becomes "Saturday 5 December" ("T00:00": the customer's clock)
const formatDay = (value: string): string =>
  new Date(`${value}T00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

// The WhatsApp message is rebuilt from the form each time, so edits made
// after a failed send are in it too
const updateWhatsAppLink = (): void => {
  whatsAppButton.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSummary())}`;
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

// Swap the form for the confirmation view, filled with what was really sent
export const showSent = (request: SentRequest): void => {
  sentReference.textContent = request.reference;
  sentService.textContent = request.service;
  // Improvement C: a row is only shown when the request has that detail
  const detail = (key: JobDetail["key"]): string =>
    request.details.find((item) => item.key === key)?.value ?? "";
  sentBike.textContent = detail("bike");
  sentBikeRow.hidden = !detail("bike");
  sentPrice.textContent = detail("price shown");
  sentPriceRow.hidden = !detail("price shown");
  sentReply.textContent = isReply(request.reply)
    ? REPLY_LABELS[request.reply]
    : request.reply;
  sentDropoffRow.hidden = !request.dropoff;
  if (request.dropoff) {
    sentDropoff.textContent = formatDay(request.dropoff);
  }
  requestForm.hidden = true;
  sentView.hidden = false;
  // Read out straight away, and keyboard users start from here
  sentTitle.focus();
};

export const setUpMessages = (): void => {
  // While the WhatsApp fallback is showing, keep its message up to date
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
};
