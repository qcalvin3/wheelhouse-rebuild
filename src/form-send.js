// Sending the request to Web3Forms, and deciding what the customer sees
// next: "Sent" only when Web3Forms confirms it, otherwise the failure panel.
import { requestForm, sendButton, sendingNote } from "./form-elements.js";
import { checkForm } from "./form-checks.js";
import { hideFailure, showFailed, showSent } from "./form-messages.js";
import { newReference } from "./reference.js";
import { saveCustomer } from "./returning-customers.js";

// True while a request is on its way, so a second tap can be ignored
let isSending = false;

// While sending: spinner + words, button locked, note underneath
const setSending = (sending) => {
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

const sendRequest = async () => {
  // A second tap while sending does nothing
  if (isSending) {
    return;
  }
  hideFailure();
  setSending(true);
  // One reference per attempt, made after the checks have passed.
  // First in the data, so it's the first line of Kwame's email
  const reference = newReference();
  const data = {
    reference,
    ...Object.fromEntries(new FormData(requestForm)),
  };

  for (const key of ["name", "phone", "message"]) {
    data[key] = data[key].trim();
  }
  data.subject = `New repair request ${reference} from ${data.name}`;

  // AbortSignal.timeout() isn't in older Safari (before iOS 16), so the
  // 15-second limit is built from AbortController, which works back to iOS 12
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);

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
    const result = await response.json();
    // "Sent" only when Web3Forms itself confirms it
    sent = response.ok && result.success === true;
  } catch {
    // No internet, the 15-second timeout, or a broken reply: sent stays false
  } finally {
    clearTimeout(timer);
    setSending(false);
  }

  if (sent) {
    requestForm.reset();
    sendButton.textContent = "Send request";
    showSent(data);
    saveCustomer(data);
  } else {
    showFailed();
  }
};

export const setUpSending = () => {
  requestForm.addEventListener("submit", (event) => {
    // Stop the browser's own send; we decide when it's ready
    event.preventDefault();
    if (!checkForm()) {
      return;
    }
    sendRequest();
  });
};
