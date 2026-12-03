// Wheelhouse Bike Repair: request-form.js
// Checks the request form, then sends it

// A Ghana number: 0 and 9 digits, or 233 / +233 and 9 digits
const GHANA_PHONE = /^(0|\+?233)\d{9}$/;

// Give up after 15 seconds, so a slow connection never leaves the customer waiting
const SEND_TIMEOUT_MS = 15000;

// How each reply choice reads in a sentence: "Kwame will reply on WhatsApp"
const REPLY_WORDS = {
  WhatsApp: "on WhatsApp",
  "Text message (SMS)": "by text message",
  "Phone call": "with a phone call",
};

// Kwame's WhatsApp number, in the international format wa.me needs
const WHATSAPP_NUMBER = "233244000001";

// Today's date as "YYYY-MM-DD", the same format the date box uses.
// toISOString() gives the date in UTC, and Ghana is on UTC all year,
// so this is today in Kumasi wherever the customer is
function todayInGhana() {
  return new Date().toISOString().slice(0, 10);
}

// A reference the customer can quote at the workshop. WH-0812-1432 means
// 8 Dec at 14:32. UTC is Ghana time all year, so no clock-change problem
function makeReference(now = new Date()) {
  const two = (number) => String(number).padStart(2, "0");
  const day = two(now.getUTCDate());
  const month = two(now.getUTCMonth() + 1); // months count from 0
  const hours = two(now.getUTCHours());
  const minutes = two(now.getUTCMinutes());
  return `WH-${day}${month}-${hours}${minutes}`;
}

// Write a message under a field and mark the field as wrong
function showError(field, message) {
  document.querySelector(`#${field.id}-error`).textContent = message;
  field.setAttribute("aria-invalid", "true");
}

// Empty the message and mark the field as fine again
function clearError(field) {
  document.querySelector(`#${field.id}-error`).textContent = "";
  field.removeAttribute("aria-invalid");
}

const form = document.querySelector("#request-form");

if (form) {
  // Our own error messages replace the browser's pop-ups. If JavaScript
  // fails to load, this never runs, so the browser's "required" checks
  // still protect the form
  form.noValidate = true;

  const nameField = form.querySelector("#name");
  // Each check shows or clears its field's error, and says if it passed
  function checkName() {
    if (nameField.value.trim() === "") {
      showError(nameField, "Enter your name");
      return false;
    }
    clearError(nameField);
    return true;
  }

  const phoneField = form.querySelector("#phone");
  function checkPhone() {
    // People type numbers with gaps or dashes: "024 400 0001", "024-400-0001"
    const digits = phoneField.value.replace(/[\s-]/g, "");
    if (!GHANA_PHONE.test(digits)) {
      showError(phoneField, "Enter a Ghana phone number, like 024 400 0001");
      return false;
    }
    clearError(phoneField);
    return true;
  }

  const serviceField = form.querySelector("#service");
  function checkService() {
    // "Choose a service" has value="", so nothing picked means ""
    if (serviceField.value === "") {
      showError(serviceField, "Choose a service");
      return false;
    }
    clearError(serviceField);
    return true;
  }

  const messageField = form.querySelector("#message");
  function checkMessage() {
    if (messageField.value.trim() === "") {
      showError(messageField, "Tell Kwame what's wrong with the bike");
      return false;
    }
    clearError(messageField);
    return true;
  }

  const dropoffField = form.querySelector("#dropoff");
  // Grey out past days in the calendar picker
  dropoffField.min = todayInGhana();

  function checkDropoff() {
    // Half-typed date (only the day, say): the box can't read it
    if (dropoffField.validity.badInput) {
      showError(dropoffField, "Enter the full date, or leave it empty");
      return false;
    }
    // Optional: an empty box is fine
    if (dropoffField.value === "") {
      clearError(dropoffField);
      return true;
    }
    if (dropoffField.value < todayInGhana()) {
      showError(dropoffField, "Pick today or a later day");
      return false;
    }
    // getUTCDay() gives 0 for Sunday. UTC so the day can't shift for
    // a customer whose phone is set to another time zone
    if (new Date(dropoffField.value).getUTCDay() === 0) {
      showError(
        dropoffField,
        "We're closed on Sundays. Pick Monday to Saturday."
      );
      return false;
    }
    clearError(dropoffField);
    return true;
  }

  const sendButton = form.querySelector('button[type="submit"]');
  const sendLabel = sendButton.textContent.trim(); // "Send request", read from the HTML

  // While sending: button off, so a second tap can't send Kwame a second copy
  function setSending(isSending) {
    sendButton.disabled = isSending;
    sendButton.textContent = isSending ? "Sending…" : sendLabel;
  }

  const statusArea = document.querySelector("#form-status");
  const alertArea = document.querySelector("#form-alert");

  // Remove an old "Sent" or "Didn't send", so only the latest result shows
  function clearMessages() {
    statusArea.replaceChildren();
    alertArea.replaceChildren();
  }

  // The whole request as one WhatsApp message, so nothing has to be retyped
  function whatsappLink(reference) {
    const data = buildRequest(reference);
    const message = [
      `Reference: ${data.reference}`,
      "Hi Kwame, I tried to send this from your website:",
      `Name: ${data.name}`,
      `Phone: ${data.phone}`,
      `Service: ${data.service}`,
      `Problem: ${data.message}`,
      `Drop-off day: ${data.dropoff}`,
      `Reply by: ${data.reply}`,
    ].join("\n");
    return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  }

  // One message panel: a bold first line, then a detail line
  function makePanel(kind, titleText, detailText) {
    const panel = document.createElement("div");
    panel.className = `form-panel form-panel--${kind}`;

    const title = document.createElement("p");
    title.className = "form-panel-title";
    title.textContent = titleText;

    const detail = document.createElement("p");
    detail.textContent = detailText;

    panel.append(title, detail);
    return panel;
  }

  // "Sent": a calm message, read out when the screen reader is free.
  // The reference is in the bold line, so it's the first thing they see
  function showSent(replyBy, reference) {
    statusArea.replaceChildren(
      makePanel(
        "sent",
        `Sent. Your reference is ${reference}.`,
        `Mention it when you bring your bike in. Kwame will reply ${REPLY_WORDS[replyBy] ?? "soon"} during opening hours, Monday to Saturday, 8am to 5:30pm.`
      )
    );
  }

  // "Didn't send": read out straight away, because the customer needs to act
  function showFailed(reference) {
    const panel = makePanel(
      "failed",
      "Your request didn't send.",
      "Your details are still here. Try again, or send it on WhatsApp instead."
    );

    const link = document.createElement("a");
    link.className = "btn btn-secondary";
    link.textContent = "Send on WhatsApp instead";
    link.href = whatsappLink(reference);
    // Rebuild on tap, in case they corrected something after the failure
    link.addEventListener("click", () => {
      link.href = whatsappLink(reference);
    });

    panel.append(link);
    alertArea.replaceChildren(panel);
  }

  // What Kwame's email will contain: every field in the form, tidied up
  function buildRequest(reference) {
    const data = Object.fromEntries(new FormData(form));
    data.name = data.name.trim();
    data.message = data.message.trim();
    // The words the customer saw ("Brake overhaul"), not the short value ("brakes")
    data.service = serviceField.selectedOptions[0].textContent;
    data.dropoff = data.dropoff || "Not given";
    // In the subject so Kwame can search his inbox for it
    data.subject = `New repair request ${reference} from ${data.name}`;
    // First, so it's the first thing Kwame sees in the email
    return { reference, ...data };
  }

  // Answers true only when Web3Forms confirms it emailed Kwame.
  // Anything else (no internet, the timeout, an error reply) is false
  async function sendRequest(reference) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(buildRequest(reference)),
        signal: controller.signal,
      });
      const result = await response.json();
      return response.ok && result.success === true;
    } catch {
      // No internet, the timeout, or a reply that isn't JSON
      return false;
    } finally {
      clearTimeout(timer);
    }
  }

  // Every field with its check, in the order they appear on the page
  const checks = [
    { field: nameField, check: checkName },
    { field: phoneField, check: checkPhone },
    { field: serviceField, check: checkService },
    { field: messageField, check: checkMessage },
    { field: dropoffField, check: checkDropoff },
  ];

  form.addEventListener("submit", async (event) => {
    // Stop the browser posting the form, so we can check it first
    event.preventDefault();

    clearMessages();

    // Run every check (not just up to the first failure), so all errors show at once
    const failed = checks.filter((item) => !item.check());

    if (failed.length > 0) {
      // Cursor on the first wrong field: a screen reader then reads its label and error
      failed[0].field.focus();
      return;
    }

    // One reference per attempt, used in the email and the WhatsApp fallback
    const reference = makeReference();
    setSending(true);
    const sent = await sendRequest(reference);
    setSending(false);
    if (sent) {
      showSent(form.elements.reply.value, reference);
      form.reset();
    } else {
      // tell the customer it didn't send, and keep their details
      showFailed(reference);
    }
  });

  // Once a field shows an error, re-check it as the customer types, so the
  // error disappears as soon as it's fixed. Fields without errors stay quiet
  for (const { field, check } of checks) {
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        check();
      }
    });
  }

  // Links with data-service ("Ask for a quote"): pick that service, show
  // the form and put the cursor in the first box.
  // Without JavaScript the link still jumps to the form
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-service]");
    if (!link) {
      return;
    }
    event.preventDefault();
    serviceField.value = link.dataset.service;
    clearError(serviceField);
    document.querySelector("#form-title").scrollIntoView();
    nameField.focus({ preventScroll: true });
  });

  // === Text message (SMS) option ===
  // For riders without WhatsApp or mobile data, and Deaf riders who can't call.
  // Only on touch phones: a laptop has no SMS app, so the button would do
  // nothing. The plain "Text us" link under the form still works everywhere
  const smsButton = form.querySelector("#send-sms");

  if (smsButton && window.matchMedia("(pointer: coarse)").matches) {
    smsButton.hidden = false;

    smsButton.addEventListener("click", () => {
      // Same check as Send: a box of spaces is empty
      if (!checkMessage()) {
        messageField.focus();
        return;
      }
      // Standard SMS link format (RFC 5724): sms:number?body=message
      const message = encodeURIComponent(messageField.value.trim());
      window.location.href = `sms:${smsButton.dataset.number}?body=${message}`;
    });
  }
}
