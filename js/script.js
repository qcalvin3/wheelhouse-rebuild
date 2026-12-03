// Wheelhouse Bike Repair: script.js

// === Menu: links in the header on wider screens; on phones a pop-up that
//     closes after a link is chosen, on Escape, or when focus leaves ===
// Shared tablet/desktop breakpoint: keep 48rem in sync with
// @media (min-width: 48rem) in css/styles.css
const DESKTOP_BREAKPOINT = "(min-width: 48rem)";
const menu = document.querySelector(".site-nav details");

if (menu) {
  const toggle = menu.querySelector("summary");

  // On tablets and up the links sit in the header, so keep the menu open there
  const wideScreen = window.matchMedia(DESKTOP_BREAKPOINT);
  const syncMenuToScreen = () => {
    menu.open = wideScreen.matches;
  };
  syncMenuToScreen();
  wideScreen.addEventListener("change", syncMenuToScreen);

  // Remove the media-query listener when the page is permanently unloaded
  // (keeping it alive if the browser caches the page in bfcache)
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) {
      wideScreen.removeEventListener("change", syncMenuToScreen);
    }
  });

  // Close after a link is chosen, so the menu doesn't cover the section
  menu.addEventListener("click", (event) => {
    if (event.target.closest("a") && !wideScreen.matches) {
      menu.open = false;
    }
  });

  // Escape closes the menu and puts focus back on "Menu"
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menu.open && !wideScreen.matches) {
      menu.open = false;
      toggle.focus();
    }
  });

  // Close when keyboard focus moves outside the menu
  menu.addEventListener("focusout", (event) => {
    if (!menu.contains(event.relatedTarget) && !wideScreen.matches) {
      menu.open = false;
    }
  });
}

// === Text message (SMS) option ===
// For riders without WhatsApp or mobile data, and Deaf riders who can't call.
// The button stays hidden if this script doesn't run; the plain "Text us"
// link under the form still works on any phone.
const smsButton = document.querySelector("#send-sms");
const messageBox = document.querySelector("#message");

if (smsButton && messageBox) {
  smsButton.hidden = false;

  smsButton.addEventListener("click", () => {
    // Same "please fill in this field" message as the WhatsApp button
    if (!messageBox.reportValidity()) {
      return;
    }
    // Standard SMS link format (RFC 5724): sms:number?body=message
    const message = encodeURIComponent(messageBox.value.trim());
    window.location.href = `sms:${smsButton.dataset.number}?body=${message}`;
  });
}

// === Repair request form: checking before sending ===
const requestForm = document.querySelector("#request-form");

if (requestForm) {
  // Our own messages under each field replace the browser's pop-ups.
  // Without JavaScript, the "required" attributes still stop an empty form.
  requestForm.noValidate = true;

  const fields = {
    name: requestForm.querySelector("#name"),
    phone: requestForm.querySelector("#phone"),
    service: requestForm.querySelector("#service"),
    message: requestForm.querySelector("#message"),
    dropoff: requestForm.querySelector("#dropoff"),
  };

  // Ghana mobile numbers: 0 + 9 digits, or 233 / +233 + 9 digits
  const GHANA_PHONE = /^(?:0|\+?233)\d{9}$/;

  // Today's date as YYYY-MM-DD on the customer's own clock
  const todayText = () => {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
  };

  // The date picker greys out days before today
  fields.dropoff.min = todayText();

  // Drop-off day is optional, but it can't be in the past or a Sunday
  const checkDay = (value) => {
    if (value === "") {
      return "";
    }
    if (value < todayText()) {
      return "Pick today or a later day";
    }
    const [year, month, day] = value.split("-").map(Number);
    if (new Date(year, month - 1, day).getDay() === 0) {
      return "We're closed on Sundays. Pick Monday to Saturday.";
    }
    return "";
  };

  // The message for one field, or "" if it's fine.
  // trim() removes spaces at both ends, so spaces only counts as empty.
  const checkField = (field) => {
    const value = field.value.trim();
    switch (field.id) {
      case "name":
        return value ? "" : "Enter your name";
      case "phone":
        return GHANA_PHONE.test(value.replace(/[\s-]/g, ""))
          ? ""
          : "Enter a Ghana phone number, like 024 400 0001";
      case "service":
        return value ? "" : "Choose a service";
      case "message":
        return value ? "" : "Tell Kwame what's wrong with the bike";
      case "dropoff":
        return checkDay(value);
      default:
        return "";
    }
  };

  // Show an error: "!" plus the words (never colour alone), and mark the
  // field invalid so screen readers say so and the CSS draws the red border
  const showError = (field, message) => {
    const errorLine = requestForm.querySelector(`#${field.id}-error`);
    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = "!";
    errorLine.replaceChildren(mark, ` ${message}`);
    field.setAttribute("aria-invalid", "true");
  };

  const clearError = (field) => {
    requestForm.querySelector(`#${field.id}-error`).replaceChildren();
    field.removeAttribute("aria-invalid");
  };

  // Check every field, show what's wrong, and move focus to the first
  // wrong field. Returns true when everything is fine.
  const checkForm = () => {
    let firstWrong = null;
    for (const field of Object.values(fields)) {
      const message = checkField(field);
      if (message) {
        showError(field, message);
        firstWrong ??= field;
      } else {
        clearError(field);
      }
    }
    if (firstWrong) {
      firstWrong.focus();
    }
    return firstWrong === null;
  };

  // Clear a field's error as soon as the customer fixes it
  requestForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field.getAttribute("aria-invalid") === "true" && !checkField(field)) {
      clearError(field);
    }
  });

  // === Sending (Web3Forms) and telling the customer what happened ===
  const successBox = requestForm.querySelector("#form-success");
  const failureBox = requestForm.querySelector("#form-failure");
  const sendButton = requestForm.querySelector('button[type="submit"]');
  const WHATSAPP_NUMBER = "233244000001";

  // How the "Sent" message names each reply method
  const REPLY_WORDS = {
    WhatsApp: "on WhatsApp",
    SMS: "by text message",
    "Phone call": "by phone",
  };

  // Everything the customer typed, as one readable message for WhatsApp
  const buildSummary = () => {
    const data = new FormData(requestForm);
    const lines = [
      "Hi Kwame, I'd like to request a repair.",
      `Name: ${data.get("name").trim()}`,
      `Phone: ${data.get("phone").trim()}`,
      `Service: ${data.get("service")}`,
      `Problem: ${data.get("message").trim()}`,
    ];
    if (data.get("dropoff")) {
      lines.push(`Drop-off day: ${data.get("dropoff")}`);
    }
    lines.push(`Please reply: ${data.get("reply")}`);
    return lines.join("\n");
  };

  // Fill a message box: a mark (hidden from screen readers), a bold first
  // line, then a sentence. textContent only, so nothing typed can run as code.
  const fillPanel = (box, panelClass, symbol, title, text) => {
    box.className = `status-panel ${panelClass}`;
    const mark = document.createElement("span");
    mark.setAttribute("aria-hidden", "true");
    mark.textContent = symbol;
    const heading = document.createElement("strong");
    heading.textContent = title;
    const firstLine = document.createElement("p");
    firstLine.append(mark, " ", heading);
    const secondLine = document.createElement("p");
    secondLine.textContent = text;
    box.replaceChildren(firstLine, secondLine);
  };

  const clearMessages = () => {
    for (const box of [successBox, failureBox]) {
      box.className = "";
      box.removeAttribute("tabindex");
      box.replaceChildren();
    }
  };

  // Move focus to a message box: this also scrolls it into view, which matters
  // on phones where "Sent" appears above the button that was just pressed
  const focusBox = (box) => {
    box.tabIndex = -1;
    box.focus();
  };

  const showSent = (reply) => {
    fillPanel(
      successBox,
      "success-panel",
      "\u2713",
      "Sent.",
      `Kwame will reply ${REPLY_WORDS[reply] ?? "soon"} during opening hours, Monday to Saturday, 8am to 5:30pm.`
    );
    focusBox(successBox);
  };

  const showFailed = () => {
    fillPanel(
      failureBox,
      "failure-panel",
      "!",
      "Your request didn't send.",
      "Your details are still here. Try again, or send it on WhatsApp instead."
    );
    const whatsAppLink = document.createElement("a");
    whatsAppLink.className = "btn btn-secondary";
    whatsAppLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSummary())}`;
    whatsAppLink.textContent = "Send on WhatsApp instead";
    failureBox.append(whatsAppLink);
    focusBox(failureBox);
  };

  // While sending: the button can't be pressed twice, and says so
  const setSending = (sending) => {
    sendButton.disabled = sending;
    sendButton.textContent = sending ? "Sending\u2026" : "Send request";
  };

  const sendRequest = async () => {
    clearMessages();
    setSending(true);
    const data = Object.fromEntries(new FormData(requestForm));
    for (const key of ["name", "phone", "message"]) {
      data[key] = data[key].trim();
    }
    data.subject = `New repair request from ${data.name}`;

    let sent = false;
    try {
      const response = await fetch(requestForm.action, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      // "Sent" only when Web3Forms itself confirms it
      sent = response.ok && result.success === true;
    } catch {
      // No internet, the 15-second timeout, or a broken reply: sent stays false
    } finally {
      setSending(false);
    }

    if (sent) {
      requestForm.reset();
      showSent(data.reply);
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
    sendRequest();
  });
}
