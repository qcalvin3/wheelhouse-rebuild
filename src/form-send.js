// Sending the request to Web3Forms, which emails it to Kwame. "Sent" is only
// shown when Web3Forms confirms it; anything else shows the failure panel.
import { requestForm, sendButton, state } from "./form-elements.js";
import { checkForm } from "./form-checks.js";
import {
  hideFailure,
  setSending,
  showSent,
  showFailed,
} from "./form-messages.js";
import { saveCustomer } from "./returning-customers.js";

// A reference the customer can quote at the workshop: WH-051226-1432 is
// 5 Dec 2026 at 14:32. UTC is Ghana time all year, so no clock-change problem
export const makeReference = (now = new Date()) => {
  const two = (number) => String(number).padStart(2, "0");
  const day = two(now.getUTCDate());
  const month = two(now.getUTCMonth() + 1); // months count from 0
  const year = two(now.getUTCFullYear() % 100);
  const hours = two(now.getUTCHours());
  const minutes = two(now.getUTCMinutes());
  return `WH-${day}${month}${year}-${hours}${minutes}`;
};

const sendRequest = async () => {
  // A second tap while sending does nothing
  if (state.isSending) {
    return;
  }
  hideFailure();
  setSending(true);
  // One reference per attempt, made after the checks have passed.
  // First in the data, so it's the first line of Kwame's email
  state.reference = makeReference();
  const data = {
    reference: state.reference,
    ...Object.fromEntries(new FormData(requestForm)),
  };

  for (const key of ["name", "phone", "message"]) {
    data[key] = data[key].trim();
  }
  data.subject = `New repair request ${state.reference} from ${data.name}`;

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

if (requestForm) {
  requestForm.addEventListener("submit", (event) => {
    // Stop the browser's own send; we decide when it's ready
    event.preventDefault();
    if (!checkForm()) {
      return;
    }
    sendRequest();
  });
}
