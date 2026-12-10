// Wheelhouse Bike Repair: script.js
// The page's starting point. Each part lives in its own file; this one only
// sets them up, in the order the page needs them.
import { setUpSiteNav } from "./site-nav";
import { requestForm } from "./form-elements";
import { setUpChecks } from "./form-checks";
import { setUpMessages } from "./form-messages";
import { setUpShortcuts } from "./form-shortcuts";
import { setUpReturningCustomers } from "./returning-customers";
import { setUpSending } from "./form-send";

setUpSiteNav();

if (requestForm) {
  setUpChecks();
  setUpMessages();
  setUpShortcuts();
  setUpReturningCustomers();
  setUpSending();
}
