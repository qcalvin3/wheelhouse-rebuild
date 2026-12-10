// The "Services and prices" cards, drawn from the service data so each price
// is written in one place. script.ts loads this before form-shortcuts, which
// wires up the "Ask for a quote" links these cards contain.
import { services, settings } from "./data/services";
import { checkData } from "./data/check";
import {
  describePrice,
  STALE_TEXT,
  AFTER_INSPECTION_TEXT,
} from "./data/describe-price";
import type { IsoDate, Service } from "./data/types";
import { getElement } from "./form-elements";

const isIsoDate = (value: string): value is IsoDate =>
  /^\d{4}-\d{2}-\d{2}$/.test(value);

// Today in Ghana, which is on UTC all year
const todayInGhana = (): IsoDate => {
  const today = new Date().toISOString().slice(0, 10);
  if (!isIsoDate(today)) {
    throw new Error(`Unexpected date format: ${today}`);
  }
  return today;
};

const makeCard = (service: Service, priceText: string): HTMLLIElement => {
  const card = document.createElement("li");
  card.className = "service-card";

  const title = document.createElement("h3");
  title.textContent = service.name;

  const photo = document.createElement("img");
  photo.className = "service-photo";
  photo.src = service.photo.src;
  photo.alt = service.photo.alt;
  photo.width = service.photo.width;
  photo.height = service.photo.height;
  photo.loading = "lazy";

  const summary = document.createElement("p");
  summary.textContent = service.summary;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = priceText;
  card.append(title, photo, summary, price);

  // A job with no price yet gets a link that starts a request for it.
  // data-service holds the name because the dropdown's values are names
  if (service.pricing.kind === "afterInspection") {
    const link = document.createElement("a");
    link.href = "#request";
    link.dataset.service = service.name;
    link.textContent = "Ask for a quote";
    const linkLine = document.createElement("p");
    linkLine.className = "price";
    linkLine.append(link);
    card.append(linkLine);
  }
  return card;
};

const today = todayInGhana();
const problems = checkData(services, settings, today);
for (const problem of problems) {
  // eslint-disable-next-line no-console -- data mistakes must be visible to whoever edits services.ts
  console.error(`Service data: ${problem}`);
}

// A wrong price is worse than no price: if the data has any problem, priced
// jobs ask the customer to check with Kwame instead of showing a number
const priceFor = (service: Service): string => {
  if (problems.length === 0) {
    return describePrice(service, today, settings);
  }
  return service.pricing.kind === "afterInspection"
    ? AFTER_INSPECTION_TEXT
    : STALE_TEXT;
};

getElement<HTMLUListElement>("#services .service-list").replaceChildren(
  ...Object.values(services).map((service) =>
    makeCard(service, priceFor(service))
  )
);
