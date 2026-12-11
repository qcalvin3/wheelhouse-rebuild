// Sending the request to Web3Forms, and deciding what the customer sees
// next: "Sent" only when Web3Forms confirms it, otherwise the failure panel.
import {
  formValue,
  requestForm,
  sendButton,
  sendingNote,
} from "./form-elements";
import { checkForm } from "./form-checks";
import {
  hideFailure,
  showFailed,
  showSent,
  type SentRequest,
} from "./form-messages";
import { jobDetails } from "./job";
import { pickedJob } from "./price-line";
import { newReference } from "./reference";
import { saveCustomer } from "./returning-customers";
import { serviceNameFor } from "./service-options";

// Give up on Web3Forms after this long
const TIMEOUT_MS = 15_000;

// True while a request is on its way, so a second tap can be ignored
let isSending = false;

// While sending: spinner + words, button locked, note underneath
const setSending = (sending: boolean): void => {
  isSending = sending;
  sendButton.disabled = sending;
  sendingNote.hidden = !sending;
  if (sending) {
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    spinner.setAttribute("aria-hidden", "true");
    sendButton.replaceChildren(spinner, "Sending your request\u2026");
  }
};

// Web3Forms' answer is outside our code, so it arrives as unknown and only
// counts as sent when it really says { success: true }
const isConfirmed = (reply: unknown): boolean =>
  typeof reply === "object" &&
  reply !== null &&
  "success" in reply &&
  reply.success === true;

const sendRequest = async (): Promise<void> => {
  // A second tap while sending does nothing
  if (isSending) {
    return;
  }
  hideFailure();
  setSending(true);
  // One reference per attempt, made after the checks have passed.
  // First in the data, so it's the first line of Kwame's email
  const reference = newReference();
  const name = formValue("name").trim();
  const phone = formValue("phone").trim();
  // Kwame reads the service's name; the dropdown's value is its id
  const service = serviceNameFor(formValue("service"));
  // Improvement C: the bike and the price the customer was shown
  const details = jobDetails(pickedJob());
  const data: Record<string, FormDataEntryValue> = {
    reference,
    ...Object.fromEntries(new FormData(requestForm)),
    name,
    phone,
    service,
    message: formValue("message").trim(),
    subject: `New repair request ${reference} from ${name}`,
    ...Object.fromEntries(details.map(({ key, value }) => [key, value])),
  };
  // What the "Sent" view will show, read before the form is cleared
  const request: SentRequest = {
    reference,
    service,
    details,
    reply: formValue("reply"),
    dropoff: formValue("dropoff"),
  };

  // AbortSignal.timeout() isn't in older Safari (before iOS 16), so the
  // 15-second limit is built from AbortController, which works back to iOS 12
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

  let sent = false;
  try {
    const response = await fetch(requestForm.action, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    });
    const reply: unknown = await response.json();
    // "Sent" only when Web3Forms itself confirms it
    sent = response.ok && isConfirmed(reply);
  } catch {
    // No internet, the 15-second timeout, or a broken reply: sent stays false
  } finally {
    clearTimeout(timer);
    setSending(false);
  }

  if (sent) {
    requestForm.reset();
    sendButton.textContent = "Send request";
    showSent(request);
    saveCustomer({ name, phone });
  } else {
    showFailed();
  }
};

export const setUpSending = (): void => {
  requestForm.addEventListener("submit", (event) => {
    // Stop the browser's own send; we decide when it's ready
    event.preventDefault();
    if (!checkForm()) {
      return;
    }
    void sendRequest();
  });
};
