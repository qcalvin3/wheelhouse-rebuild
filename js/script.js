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
        // A half-typed date reads as "" but the browser flags it as badInput,
        // so it isn't let through as "no day chosen"
        if (field.validity.badInput) {
          return "Finish the date, or clear it";
        }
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
  const failureBox = requestForm.querySelector("#form-failure");
  const sendButton = requestForm.querySelector('button[type="submit"]');
  const whatsAppButton = requestForm.querySelector("#whatsapp-fallback");
  const sendingNote = requestForm.querySelector("#sending-note");
  const sentView = document.querySelector("#request-sent");
  const sentTitle = document.querySelector("#request-sent-title");
  const sendAnotherButton = document.querySelector("#send-another");
  const WHATSAPP_NUMBER = "233244000001";

  // A reference the customer can quote at the workshop: WH-051226-1432 is
  // 5 Dec 2026 at 14:32. UTC is Ghana time all year, so no clock-change problem
  const makeReference = (now = new Date()) => {
    const two = (number) => String(number).padStart(2, "0");
    const day = two(now.getUTCDate());
    const month = two(now.getUTCMonth() + 1); // months count from 0
    const year = two(now.getUTCFullYear() % 100);
    const hours = two(now.getUTCHours());
    const minutes = two(now.getUTCMinutes());
    return `WH-${day}${month}${year}-${hours}${minutes}`;
  };

  // The reference for the current attempt, so the email, "Sent" and the
  // WhatsApp fallback all carry the same one
  let reference = "";

  // The WhatsApp message is rebuilt from the form each time, so edits made
  // after a failed send are in it too
  const updateWhatsAppLink = () => {
    whatsAppButton.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildSummary())}`;
  };
  requestForm.addEventListener("input", () => {
    if (!whatsAppButton.hidden) {
      updateWhatsAppLink();
    }
  });
  let isSending = false;

  // How each reply method reads in the summary
  const REPLY_LABELS = {
    WhatsApp: "WhatsApp",
    SMS: "Text message (SMS)",
    "Phone call": "Phone call",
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
      `Reference: ${reference}`,
    ];
    if (data.get("dropoff")) {
      lines.push(`Drop-off day: ${data.get("dropoff")}`);
    }
    lines.push(`Please reply: ${data.get("reply")}`);
    // Leave out details the customer didn't fill in
    return lines.filter((line) => !line.endsWith(": ")).join("\n");
  };

  // "2026-12-05" becomes "Saturday 5 December"
  const formatDay = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  };

  // Alert icon: a circle with "!", drawn as shapes and hidden from screen readers
  const makeAlertIcon = () => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    svg.classList.add("failure-icon");
    svg.innerHTML =
      '<circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M12 7v6" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>' +
      '<circle cx="12" cy="17" r="1.4" fill="currentColor"/>';
    return svg;
  };

  const hideFailure = () => {
    failureBox.replaceChildren();
    whatsAppButton.hidden = true;
    whatsAppButton.removeAttribute("href");
  };

  // A brand-new panel every time, so its rise-and-shake plays once per failure
  const showFailed = () => {
    const panel = document.createElement("div");
    panel.className = "failure-panel";
    const title = document.createElement("p");
    title.className = "failure-title";
    title.textContent = "We couldn't send your request";
    const text = document.createElement("p");
    text.textContent =
      "Your details haven't been lost. Please try again or contact Kwame directly on WhatsApp.";
    panel.append(makeAlertIcon(), title, text);
    failureBox.replaceChildren(panel);

    updateWhatsAppLink();
    whatsAppButton.hidden = false;
    sendButton.textContent = "Try again";
    // role="alert" on #form-failure reads the panel out once. Focus goes to
    // "Try again" rather than the panel, so it isn't read a second time
    sendButton.focus();
  };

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

  // Swap the form for the confirmation view, filled with what was really sent
  const showSent = (data) => {
    sentView.querySelector("#sent-reference").textContent = data.reference;
    sentView.querySelector("#sent-service").textContent = data.service;
    sentView.querySelector("#sent-reply").textContent =
      REPLY_LABELS[data.reply] ?? data.reply;
    const dropoffRow = sentView.querySelector("#sent-dropoff-row");
    dropoffRow.hidden = !data.dropoff;
    if (data.dropoff) {
      sentView.querySelector("#sent-dropoff").textContent = formatDay(
        data.dropoff
      );
    }
    requestForm.hidden = true;
    sentView.hidden = false;
    // Read out straight away, and keyboard users start from here
    sentTitle.focus();
  };

  // "Send another request": back to an empty form, starting at the first field
  sendAnotherButton.addEventListener("click", () => {
    sentView.hidden = true;
    requestForm.hidden = false;
    // A returning customer starts at Service; a new one at their name
    const returning = fillFromSaved();
    (returning ? fields.service : fields.name).focus();
  });

  const sendRequest = async () => {
    // A second tap while sending does nothing
    if (isSending) {
      return;
    }
    hideFailure();
    setSending(true);
    // One reference per attempt, made after the checks have passed.
    // First in the data, so it's the first line of Kwame's email
    reference = makeReference();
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
  // === Text message (SMS): touch phones only ===
  // A "coarse pointer" means a finger on a touch screen, where a texting app
  // exists. On laptops, sms: links only open a "pick an app" prompt, so the
  // button stays hidden there. The "Text us" link under the form still works.
  const smsButton = requestForm.querySelector("#send-sms");
  const isTouchScreen = window.matchMedia("(pointer: coarse)").matches;

  if (smsButton && isTouchScreen) {
    smsButton.hidden = false;

    smsButton.addEventListener("click", () => {
      // Same rule as the form: spaces only counts as empty
      const problem = checkField(fields.message);
      if (problem) {
        showError(fields.message, problem);
        fields.message.focus();
        return;
      }
      clearError(fields.message);
      // A text is a request too, so it gets its own reference
      reference = makeReference();
      // Standard SMS link format (RFC 5724): sms:number?body=message
      window.location.href = `sms:${smsButton.dataset.number}?body=${encodeURIComponent(buildSummary())}`;
    });
  }
  // === Links that start a request for a service ("Ask for a quote") ===
  // Without JavaScript they just jump to the form. With it, they also pick
  // the service and put the cursor where the customer types next.
  for (const link of document.querySelectorAll("a[data-service]")) {
    link.addEventListener("click", (event) => {
      // The browser's own jump to #request runs after this handler and was
      // undoing the focus, so the jump is done here instead, in the right order
      event.preventDefault();
      // If the confirmation view is showing, bring the form back first
      sentView.hidden = true;
      requestForm.hidden = false;
      fields.service.value = link.dataset.service;
      clearError(fields.service);
      history.pushState(null, "", link.hash);
      // Centre the message box itself: on a phone the section top leaves it
      // below the screen
      fields.message.scrollIntoView({ block: "center" });
      fields.message.focus({ preventScroll: true });
    });
  }
  // === Extra: remember returning customers ===
  // After a CONFIRMED send, the customer's name and phone are kept on their
  // own device (localStorage), so a repeat request starts filled in. Nothing
  // else is saved: not the problem, the service or the day.
  const STORAGE_KEY = "wheelhouse-customer";
  const returningNote = requestForm.querySelector("#returning-note");
  const returningName = requestForm.querySelector("#returning-name");
  const clearDetailsButton = requestForm.querySelector("#clear-details");

  // Storage can be blocked (private browsing, full storage, strict settings).
  // Every read and write is wrapped, so if it fails the form works as normal.
  const loadCustomer = () => {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (
        saved &&
        typeof saved.name === "string" &&
        typeof saved.phone === "string"
      ) {
        return saved;
      }
    } catch {
      // Blocked or unreadable: treat them as a new customer
    }
    return null;
  };

  const saveCustomer = ({ name, phone }) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ name, phone }));
    } catch {
      // Blocked: nothing is remembered, and nothing breaks
    }
  };

  const forgetCustomer = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Blocked: there was nothing saved to remove
    }
  };

  // Fill name and phone only when both boxes are empty, so we never overwrite
  // what someone typed. Returns true when a returning customer was filled in.
  const fillFromSaved = () => {
    const saved = loadCustomer();
    if (!saved || fields.name.value || fields.phone.value) {
      returningNote.hidden = true;
      return false;
    }
    fields.name.value = saved.name;
    fields.phone.value = saved.phone;
    // textContent: a saved name is only ever shown as text, never run as code
    returningName.textContent = saved.name;
    returningNote.hidden = false;
    return true;
  };

  // "Not you? Clear my details": forget them for good on this device
  clearDetailsButton.addEventListener("click", () => {
    forgetCustomer();
    fields.name.value = "";
    fields.phone.value = "";
    returningNote.hidden = true;
    fields.name.focus();
  });

  // A changed name means it may be someone else: stop welcoming the saved
  // customer, and clear their number if it is still the one we filled in
  fields.name.addEventListener("input", () => {
    if (returningNote.hidden) return;
    returningNote.hidden = true;
    const saved = loadCustomer();
    if (saved && fields.phone.value === saved.phone) {
      fields.phone.value = "";
    }
  });

  fillFromSaved();
  requestForm.addEventListener("submit", (event) => {
    // Stop the browser's own send; we decide when it's ready
    event.preventDefault();
    if (!checkForm()) {
      return;
    }
    sendRequest();
  });
}
