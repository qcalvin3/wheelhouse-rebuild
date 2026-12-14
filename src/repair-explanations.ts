// "Common repairs explained": what each job involves, drawn from the same data
// as the service cards, so a new service brings its explanation with it.
// script.ts loads this before form-shortcuts, which wires up the links here.
import { services } from "./data/services";
import type { Service } from "./data/types";
import { getElement } from "./form-elements";

const makeRepair = (service: Service): HTMLDetailsElement => {
  const repair = document.createElement("details");
  repair.className = "faq";

  const name = document.createElement("summary");
  name.textContent = service.name;

  const explanation = document.createElement("p");
  explanation.textContent = service.explanation;

  // Starts a request for this repair, like the quote links on the cards
  const link = document.createElement("a");
  link.href = "#request";
  link.dataset.service = service.id;
  link.textContent = `Ask Kwame about ${service.name.toLowerCase()}`;
  const linkLine = document.createElement("p");
  linkLine.append(link);

  repair.append(name, explanation, linkLine);
  return repair;
};

getElement<HTMLElement>("#repair-list").replaceChildren(
  ...Object.values(services).map(makeRepair)
);
