// What a service dropdown value can be, with no page code, so the form and
// the tests share one definition
import { services } from "./data/services";
import type { ServiceChoice, ServiceId } from "./data/types";

export const SOMETHING_ELSE = "something-else" satisfies ServiceChoice;

// hasOwn, not "in": "in" also finds names every object inherits, like
// "constructor", and this predicate must only say yes to real ids
export const isServiceId = (value: string): value is ServiceId =>
  Object.hasOwn(services, value);
