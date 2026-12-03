// Wheelhouse Bike Repair: request-form.js
// Checks the request form, then sends it

// A Ghana number: 0 and 9 digits, or 233 / +233 and 9 digits
const GHANA_PHONE = /^(0|\+?233)\d{9}$/;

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

  // Every field with its check, in the order they appear on the page
  const checks = [
    { field: nameField, check: checkName },
    { field: phoneField, check: checkPhone },
    { field: serviceField, check: checkService },
    { field: messageField, check: checkMessage },
    { field: dropoffField, check: checkDropoff },
  ];

  form.addEventListener("submit", (event) => {
    // Stop the browser posting the form, so we can check it first
    event.preventDefault();

    // Run every check (not just up to the first failure), so all errors show at once
    const failed = checks.filter((item) => !item.check());

    if (failed.length > 0) {
      // Cursor on the first wrong field: a screen reader then reads its label and error
      failed[0].field.focus();
      return;
    }
    // Everything is fine: sending comes in step 4.3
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
