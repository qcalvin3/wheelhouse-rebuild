// "Common repairs explained": what each job involves, drawn from the same
// data as the cards, so a new service brings its explanation with it.
import { services } from "./data/services";
import type { Service } from "./data/types";

// One repair: the name opens to show the explanation, plus a link that
// starts a request for it (form-shortcuts picks the service from data-service)
const makeRepair = (service: Service): HTMLDetailsElement => {
  const repair = document.createElement("details");
  repair.className = "faq";

  const name = document.createElement("summary");
  name.textContent = service.name;

  const explanation = document.createElement("p");
  explanation.textContent = service.explanation;

  const link = document.createElement("a");
  link.href = "#request";
  link.dataset.service = service.id;
  // Each link names its repair, so a screen reader's list of links is clear
  link.textContent = `Ask Kwame about ${service.name.toLowerCase()}`;
  const linkLine = document.createElement("p");
  linkLine.append(link);

  repair.append(name, explanation, linkLine);
  return repair;
};

// The section starts hidden in the HTML, so without JavaScript there is no
// empty heading; it is shown once the explanations are in
export const drawRepairs = (): void => {
  const section = document.querySelector("#repairs");
  const list = document.querySelector("#repair-list");
  if (!(section instanceof HTMLElement) || !list) {
    return;
  }
  list.replaceChildren(...Object.values(services).map(makeRepair));
  section.hidden = false;
};
