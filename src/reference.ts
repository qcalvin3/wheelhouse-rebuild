// The reference number a customer can quote at the workshop (Emmanuel's
// EE04 improvement). One reference per attempt, shared by the email, the
// "Sent" view, the WhatsApp fallback and a text message.

// WH-051226-1432 is 5 Dec 2026 at 14:32. UTC is Ghana time all year, so no
// clock-change problem
export const makeReference = (now = new Date()): string => {
  const two = (number: number): string => String(number).padStart(2, "0");
  const day = two(now.getUTCDate());
  const month = two(now.getUTCMonth() + 1); // months count from 0
  const year = two(now.getUTCFullYear() % 100);
  const hours = two(now.getUTCHours());
  const minutes = two(now.getUTCMinutes());
  return `WH-${day}${month}${year}-${hours}${minutes}`;
};

// Kept in this file: an imported variable can't be reassigned by the file
// that imports it, so other files go through these two functions
let reference = "";

// Start a new attempt: make a fresh reference and remember it
export const newReference = (): string => {
  reference = makeReference();
  return reference;
};

// The reference of the current attempt ("" before the first one)
export const currentReference = (): string => reference;
