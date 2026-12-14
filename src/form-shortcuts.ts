// Two shortcuts into a request: the SMS button on touch phones, and links
// such as "Ask for a quote" that pick a service and jump to the form
import { requestForm, fields, sentView, state } from "./form-elements";
import { checkField, showError, clearError } from "./form-checks";
import { buildSummary } from "./form-messages";
import { makeReference } from "./form-send";

// === Text message (SMS): touch phones only ===
// A "coarse pointer" means a finger on a touch screen, where a texting app
// exists. On laptops, sms: links only open a "pick an app" prompt, so the
// button stays hidden there. The "Text us" link under the form still works.
const smsButton = requestForm.querySelector<HTMLButtonElement>("#send-sms");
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
    state.reference = makeReference();
    // Standard SMS link format (RFC 5724): sms:number?body=message
    window.location.href = `sms:${smsButton.dataset.number ?? ""}?body=${encodeURIComponent(buildSummary())}`;
  });
}

// === Links that start a request for a service ("Ask for a quote") ===
// Without JavaScript they just jump to the form. With it, they also pick
// the service and put the cursor where the customer types next.
// One listener on the whole page, so it works for links added at any time
// (the cards and the repairs section draw theirs from the data), whichever
// file runs first. The click can land on text, which isn't an Element
document.addEventListener("click", (event) => {
  const target = event.target;
  const link =
    target instanceof Element ? target.closest("a[data-service]") : null;
  if (!(link instanceof HTMLAnchorElement)) {
    return;
  }
  // The browser's own jump to #request runs after this handler and was
  // undoing the focus, so the jump is done here instead, in the right order
  event.preventDefault();
  // If the confirmation view is showing, bring the form back first
  sentView.hidden = true;
  requestForm.hidden = false;
  fields.service.value = link.dataset.service ?? "";
  // Setting .value doesn't fire "change", so announce it: the price line
  // and the bike field listen for it
  fields.service.dispatchEvent(new Event("change"));
  clearError(fields.service);
  history.pushState(null, "", link.hash);
  // Centre the message box itself: on a phone the section top leaves it
  // below the screen
  fields.message.scrollIntoView({ block: "center" });
  fields.message.focus({ preventScroll: true });
});
