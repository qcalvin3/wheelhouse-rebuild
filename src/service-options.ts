// The service dropdown, drawn from the same data as the cards. Option values
// are ids, for the code; anything a person reads (Kwame's email, WhatsApp,
// the "Sent" view) shows the service's name instead.
import { services } from "./data/services";
import { isServiceId, SOMETHING_ELSE } from "./service-choice";
import { fields } from "./form-elements";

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
