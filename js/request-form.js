// Wheelhouse Bike Repair: request-form.js
// Checks the request form, then sends it

// A Ghana number: 0 and 9 digits, or 233 / +233 and 9 digits
const GHANA_PHONE = /^(0|\+?233)\d{9}$/;

// Give up after 15 seconds, so a slow connection never leaves the customer waiting
const SEND_TIMEOUT_MS = 15000;

// Today's date as "YYYY-MM-DD", the same format the date box uses.
// toISOString() gives the date in UTC, and Ghana is on UTC all year,
// so this is today in Kumasi wherever the customer is
function todayInGhana() {
  return new Date().toISOString().slice(0, 10);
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

  // What Kwame's email will contain: every field in the form, tidied up
  function buildRequest() {
    const data = Object.fromEntries(new FormData(form));
    data.name = data.name.trim();
    data.message = data.message.trim();
    // The words the customer saw ("Brake overhaul"), not the short value ("brakes")
    data.service = serviceField.selectedOptions[0].textContent;
    data.dropoff = data.dropoff || "Not given";
    return data;
  }

  // Answers true only when Web3Forms confirms it emailed Kwame.
  // Anything else (no internet, the timeout, an error reply) is false
  async function sendRequest() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);

    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(buildRequest()),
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

    // Run every check (not just up to the first failure), so all errors show at once
    const failed = checks.filter((item) => !item.check());

    if (failed.length > 0) {
      // Cursor on the first wrong field: a screen reader then reads its label and error
      failed[0].field.focus();
      return;
    }

    // Everything is fine: send it to Web3Forms (the address in the form's action)
    setSending(true);
    const sent = await sendRequest();
    setSending(false);
    if (sent) {
      // Step 4.4: tell the customer it was sent, and clear the form
    } else {
      // Step 4.4: tell the customer it didn't send, and keep their details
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
}
