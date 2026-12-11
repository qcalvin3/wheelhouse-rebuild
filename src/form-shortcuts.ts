// Shortcuts into a request: the text-message (SMS) button on touch phones,
// and the "Ask for a quote" links that pick a service for the customer.
import { fields, requestForm, sentView, smsButton } from "./form-elements";
import { checkField, clearError, showError } from "./form-checks";
import { buildSummary } from "./form-messages";
import { newReference } from "./reference";

export const setUpShortcuts = (): void => {
  // Text message (SMS): touch phones only.
  // A "coarse pointer" means a finger on a touch screen, where a texting app
  // exists. On laptops, sms: links only open a "pick an app" prompt, so the
  // button stays hidden there. The "Text us" link under the form still works.
  const isTouchScreen = window.matchMedia("(pointer: coarse)").matches;

  if (isTouchScreen) {
    smsButton.hidden = false;

    smsButton.addEventListener("click", () => {
      // Same rule as the form: spaces only counts as empty
      const problem = checkField("message");
      if (problem) {
        showError("message", problem);
        fields.message.focus();
        return;
      }
      clearError("message");
      // A text is a request too, so it gets its own reference
      newReference();
      // Standard SMS link format (RFC 5724): sms:number?body=message
      const number = smsButton.dataset.number ?? "";
      window.location.href = `sms:${number}?body=${encodeURIComponent(buildSummary())}`;
    });
  }

  // Links that start a request for a service ("Ask for a quote").
  // Without JavaScript they just jump to the form. With it, they also pick
  // the service and put the cursor where the customer types next.
  for (const link of document.querySelectorAll("a[data-service]")) {
    // The selector already asks for <a>, but TypeScript only knows "Element"
    if (!(link instanceof HTMLAnchorElement)) {
      continue;
    }
    link.addEventListener("click", (event) => {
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
      clearError("service");
      history.pushState(null, "", link.hash);
      // Centre the message box itself: on a phone the section top leaves it
      // below the screen
      fields.message.scrollIntoView({ block: "center" });
      fields.message.focus({ preventScroll: true });
    });
  }
};
