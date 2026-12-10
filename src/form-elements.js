// The request form's elements, shared by the form files. On a page without
// the form these are null, so every file checks requestForm before using them.
export const requestForm = document.querySelector("#request-form");

const find = (selector) => requestForm?.querySelector(selector) ?? null;

export const fields = {
  name: find("#name"),
  phone: find("#phone"),
  service: find("#service"),
  message: find("#message"),
  dropoff: find("#dropoff"),
};

export const failureBox = find("#form-failure");
export const sendButton = find('button[type="submit"]');
export const whatsAppButton = find("#whatsapp-fallback");
export const sendingNote = find("#sending-note");
export const sentView = document.querySelector("#request-sent");
export const sentTitle = document.querySelector("#request-sent-title");
export const sendAnotherButton = document.querySelector("#send-another");

// Shared between files: the current attempt's reference (so the email,
// "Sent" and the WhatsApp fallback all carry the same one), and whether a
// send is under way
export const state = { reference: "", isSending: false };
