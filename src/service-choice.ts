// What a service dropdown value can be. It has no page code, so the form and
// the tests (which run without a page) share this one definition.
import { services } from "./data/services";
import type { ServiceChoice, ServiceId } from "./data/types";

export const SOMETHING_ELSE = "something-else" satisfies ServiceChoice;

// hasOwn, not "in": "in" also finds names every object inherits, such as
// "constructor", and the predicate would then promise a ServiceId wrongly
export const isServiceId = (value: string): value is ServiceId =>
  Object.hasOwn(services, value);
