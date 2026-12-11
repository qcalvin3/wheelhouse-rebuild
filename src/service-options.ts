// The service dropdown, drawn from the same data as the cards. Option values
// are ids, for the code; anything a person reads (Kwame's email, WhatsApp,
// the "Sent" view) shows the service's name instead.
import { services } from "./data/services";
import type { ServiceChoice, ServiceId } from "./data/types";
import { fields } from "./form-elements";

const SOMETHING_ELSE = "something-else" satisfies ServiceChoice;

// hasOwn, not "in": "in" also finds names every object inherits, like
// "constructor", and this predicate must only say yes to real ids
const isServiceId = (value: string): value is ServiceId =>
  Object.hasOwn(services, value);

// The words a person reads for a dropdown value ("" when nothing is chosen)
export const serviceNameFor = (value: string): string => {
  if (isServiceId(value)) {
    return services[value].name;
  }
  return value === SOMETHING_ELSE ? "Something else" : "";
};

const makeOption = (value: string, text: string): HTMLOptionElement =>
  new Option(text, value);

export const drawServiceOptions = (): void => {
  fields.service.replaceChildren(
    makeOption("", "Choose a service"),
    ...Object.values(services).map((service) =>
      makeOption(service.id, service.name)
    ),
    makeOption(SOMETHING_ELSE, serviceNameFor(SOMETHING_ELSE))
  );
};
