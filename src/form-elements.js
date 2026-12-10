// Every element the request form scripts use, looked up once and shared.
// Each lookup goes through document, so a missing form gives null here
// instead of an error; script.js only sets the form up when it exists.

export const requestForm = document.querySelector("#request-form");

export const fields = {
  name: document.querySelector("#name"),
  phone: document.querySelector("#phone"),
  service: document.querySelector("#service"),
  message: document.querySelector("#message"),
  dropoff: document.querySelector("#dropoff"),
};

// Sending and the messages around it
export const sendButton = document.querySelector(
  '#request-form button[type="submit"]'
);
export const sendingNote = document.querySelector("#sending-note");
export const failureBox = document.querySelector("#form-failure");
export const whatsAppButton = document.querySelector("#whatsapp-fallback");
export const smsButton = document.querySelector("#send-sms");

// The confirmation shown after a confirmed send
export const sentView = document.querySelector("#request-sent");
export const sentTitle = document.querySelector("#request-sent-title");
export const sendAnotherButton = document.querySelector("#send-another");

// The returning-customer banner
export const returningNote = document.querySelector("#returning-note");
export const returningName = document.querySelector("#returning-name");
export const clearDetailsButton = document.querySelector("#clear-details");
