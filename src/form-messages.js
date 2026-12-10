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
} from "./form-elements.js";
import { fillFromSaved } from "./returning-customers.js";

const WHATSAPP_NUMBER = "233244000001";

// How each reply method reads in the summary
const REPLY_LABELS = {
  WhatsApp: "WhatsApp",
  SMS: "Text message (SMS)",
  "Phone call": "Phone call",
};

// Everything the customer typed, as one readable message for WhatsApp
export const buildSummary = () => {
  const data = new FormData(requestForm);
  const lines = [
    "Hi Kwame, I'd like to request a repair.",
    `Name: ${data.get("name").trim()}`,
    `Phone: ${data.get("phone").trim()}`,
    `Service: ${data.get("service")}`,
    `Problem: ${data.get("message").trim()}`,
    `Reference: ${state.reference}`,
  ];
  if (data.get("dropoff")) {
    lines.push(`Drop-off day: ${data.get("dropoff")}`);
  }
  lines.push(`Please reply: ${data.get("reply")}`);
  // Leave out details the customer didn't fill in
  return lines.filter((line) => !line.endsWith(": ")).join("\n");
};

// The WhatsApp message is rebuilt from the form each time, so edits made
// after a failed send are in it too
const updateWhatsAppLink = () => {
  whatsAppButton.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSummary())}`;
};

// "2026-12-05" becomes "Saturday 5 December"
const formatDay = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

// Alert icon: a circle with "!", drawn as shapes and hidden from screen readers
const makeAlertIcon = () => {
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

export const hideFailure = () => {
  failureBox.replaceChildren();
  whatsAppButton.hidden = true;
  whatsAppButton.removeAttribute("href");
};

// A brand-new panel every time, so its rise-and-shake plays once per failure
export const showFailed = () => {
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
export const setSending = (sending) => {
  state.isSending = sending;
  sendButton.disabled = sending;
  sendingNote.hidden = !sending;
  if (sending) {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    sendButton.replaceChildren(spinner, "Sending your request\u2026");
  }
};

// Swap the form for the confirmation view, filled with what was really sent
export const showSent = (data) => {
  sentView.querySelector("#sent-reference").textContent = data.reference;
  sentView.querySelector("#sent-service").textContent = data.service;
  sentView.querySelector("#sent-reply").textContent =
    REPLY_LABELS[data.reply] ?? data.reply;
  const dropoffRow = sentView.querySelector("#sent-dropoff-row");
  dropoffRow.hidden = !data.dropoff;
  if (data.dropoff) {
    sentView.querySelector("#sent-dropoff").textContent = formatDay(
      data.dropoff
    );
  }
  requestForm.hidden = true;
  sentView.hidden = false;
  // Read out straight away, and keyboard users start from here
  sentTitle.focus();
};

if (requestForm) {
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
}
