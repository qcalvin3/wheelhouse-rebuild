// Wheelhouse Bike Repair: script.ts
// The page's starting point. Each part lives in its own file; this one only
// sets them up, in the order the page needs them. (If the form's elements
// were missing, form-elements stops with a message before any of this runs.)
import { drawServiceCards } from "./service-cards";
import { setUpSiteNav } from "./site-nav";
import { setUpChecks } from "./form-checks";
import { setUpMessages } from "./form-messages";
import { setUpShortcuts } from "./form-shortcuts";
import { setUpReturningCustomers } from "./returning-customers";
import { setUpSending } from "./form-send";
import { drawServiceOptions } from "./service-options";
import { drawRepairs } from "./repairs";
import { fillShopFacts } from "./shop-facts";
import { setUpPriceLine } from "./price-line";

drawServiceCards();
drawServiceOptions();
drawRepairs();
fillShopFacts();
setUpPriceLine();
setUpSiteNav();
setUpChecks();
setUpMessages();
setUpShortcuts();
setUpReturningCustomers();
setUpSending();
