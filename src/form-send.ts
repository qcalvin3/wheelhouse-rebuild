// Sending the request to Web3Forms, which emails it to Kwame. "Sent" is only
// shown when Web3Forms confirms it; anything else shows the failure panel.
import { requestForm, sendButton, state, formText } from "./form-elements";
import { checkForm } from "./form-checks";
import { hideFailure, setSending, showSent, showFailed } from "./form-messages";
import { saveCustomer } from "./returning-customers";
import { serviceNameFor } from "./service-options";
import { jobDetails } from "./job";
import { pickedJob } from "./price-line";

// Characters that can't be misread when said aloud or written down:
// no 0 or O, no 1, I or L
const CODE_CHARACTERS = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

// Three random characters, so two requests in the same minute still get
// different references (31 × 31 × 31 = 29,791 possible codes a minute).
// Math.random is enough here: the code only has to differ, not be secret
const randomCode = (): string =>
  Array.from({ length: 3 }, () =>
    CODE_CHARACTERS.charAt(Math.floor(Math.random() * CODE_CHARACTERS.length))
  ).join("");

// A reference the customer can quote at the workshop: WH-051226-1432-K7P is
// 5 Dec 2026 at 14:32, plus a random code. UTC is Ghana time all year, so no
// clock-change problem
export const makeReference = (now = new Date()): string => {
  const two = (number: number) => String(number).padStart(2, "0");
  const day = two(now.getUTCDate());
  const month = two(now.getUTCMonth() + 1); // months count from 0
  const year = two(now.getUTCFullYear() % 100);
  const hours = two(now.getUTCHours());
  const minutes = two(now.getUTCMinutes());
  return `WH-${day}${month}${year}-${hours}${minutes}-${randomCode()}`;
};

// Web3Forms' reply comes from outside this code, so it starts as unknown and
// counts as a success only when it really says { success: true }
const isSuccess = (reply: unknown): boolean =>
  typeof reply === "object" &&
  reply !== null &&
  "success" in reply &&
  reply.success === true;

const sendRequest = async (): Promise<void> => {
  // A second tap while sending does nothing
  if (state.isSending) {
    return;
  }
  hideFailure();
  setSending(true);
  // One reference per attempt, made after the checks have passed
  state.reference = makeReference();
  const form = new FormData(requestForm);
  const request = {
    name: formText(form, "name"),
    phone: formText(form, "phone"),
    // The dropdown sends an id; Kwame's email and the Sent view show the name
    service: serviceNameFor(formText(form, "service")),
    message: formText(form, "message"),
    dropoff: formText(form, "dropoff"),
    reply: formText(form, "reply"),
  };
  // Improvement C: the bike and the price the customer was shown
  const details = jobDetails(pickedJob());
  // The reference goes first, so it's the first line of Kwame's email. Every
  // field is sent, including the hidden ones Web3Forms needs (access_key, botcheck)
  const body = {
    reference: state.reference,
    ...Object.fromEntries(form),
    ...request,
    subject: `New repair request ${state.reference} from ${request.name}`,
    ...Object.fromEntries(details.map(({ key, value }) => [key, value])),
  };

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
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    const reply: unknown = await response.json();
    // "Sent" only when Web3Forms itself confirms it
    sent = response.ok && isSuccess(reply);
  } catch {
    // No internet, the 15-second timeout, or a broken reply: sent stays false
  } finally {
    clearTimeout(timer);
    setSending(false);
  }

  if (sent) {
    requestForm.reset();
    sendButton.textContent = "Send request";
    showSent({ reference: state.reference, ...request, details });
    saveCustomer(request);
  } else {
    showFailed();
  }
};

requestForm.addEventListener("submit", (event) => {
  // Stop the browser's own send; we decide when it's ready
  event.preventDefault();
  if (!checkForm()) {
    return;
  }
  void sendRequest();
});
