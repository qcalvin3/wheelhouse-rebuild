// The service dropdown, drawn from the same data as the cards. Option values
// are service ids; anything a person reads (the email, the WhatsApp message,
// the Sent view) shows the service's name instead.
import { services } from "./data/services";
import type { ServiceChoice, ServiceId } from "./data/types";
import { fields } from "./form-elements";

const SOMETHING_ELSE: ServiceChoice = "something-else";

// hasOwn, not "in": "in" also finds names every object inherits, such as
// "constructor", and the predicate would then promise a ServiceId wrongly
const isServiceId = (value: string): value is ServiceId =>
  Object.hasOwn(services, value);

// The words for a dropdown value: a service's name, "Something else", or ""
// when nothing was chosen
export const serviceNameFor = (value: string): string => {
  if (isServiceId(value)) {
    return services[value].name;
  }
  return value === SOMETHING_ELSE ? "Something else" : "";
};

const makeOption = (value: string, text: string): HTMLOptionElement => {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = text;
  return option;
};

fields.service.replaceChildren(
  makeOption("", "Choose a service"),
  ...Object.values(services).map((service) =>
    makeOption(service.id, service.name)
  ),
  makeOption(SOMETHING_ELSE, serviceNameFor(SOMETHING_ELSE))
);
