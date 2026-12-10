// Wheelhouse Bike Repair: script.js
// The page's starting point. Each part lives in its own file; this one only
// sets them up, in the order the page needs them.
import { setUpSiteNav } from "./site-nav.js";
import { requestForm } from "./form-elements.js";
import { setUpChecks } from "./form-checks.js";
import { setUpMessages } from "./form-messages.js";
import { setUpShortcuts } from "./form-shortcuts.js";
import { setUpReturningCustomers } from "./returning-customers.js";
import { setUpSending } from "./form-send.js";

setUpSiteNav();

if (requestForm) {
  setUpChecks();
  setUpMessages();
  setUpShortcuts();
  setUpReturningCustomers();
  setUpSending();
}
