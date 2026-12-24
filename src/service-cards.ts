// The "Services and prices" cards, drawn from the service data so each price
// is written in one place. Their "Ask for a quote" links are wired up in
// form-shortcuts.ts.
import { services, settings } from "./data/services";
import {
  describePrice,
  STALE_TEXT,
  AFTER_INSPECTION_TEXT,
} from "./data/describe-price";
import { BIKE_TYPES } from "./data/types";
import type { IsoDate, Service } from "./data/types";
import { getElement } from "./form-elements";
import { dataBrokenAtLoad, today } from "./page-data";

// The words that stand in for a price are shown plainly, not as a price
const isNote = (text: string): boolean =>
  text === STALE_TEXT || text === AFTER_INSPECTION_TEXT;

// A link to the request form that picks this job (see form-shortcuts.ts)
const requestLink = (service: Service, text: string): HTMLAnchorElement => {
  const link = document.createElement("a");
  link.href = "#request";
  link.dataset.service = service.id;
  link.textContent = text;
  return link;
};

const makeCard = (service: Service, priceLines: string[]): HTMLLIElement => {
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

  // One line per price, so a bike-dependent job lists each bike type on its own
  const price = document.createElement("p");
  price.className = priceLines.some(isNote) ? "price price-note" : "price";
  price.append(
    ...priceLines.map((text) => {
      // "Ask Kwame for today's price" is a link that starts a request for
      // this job, so the card says how to ask, not only that you should
      const line =
        text === STALE_TEXT
          ? requestLink(service, text)
          : document.createElement("span");
      line.classList.add("price-line");
      line.textContent = text;
      return line;
    })
  );
  card.append(title, photo, summary, price);

  // A job with no price yet gets a link that starts a request for it.
  if (service.pricing.kind === "afterInspection") {
    const link = requestLink(service, "Ask for a quote");
    const linkLine = document.createElement("p");
    linkLine.className = "quote-line";
    linkLine.append(link);
    card.append(linkLine);
  }
  return card;
};

// A wrong price is worse than no price: if the data has any problem, priced
// jobs ask the customer to check with Kwame instead of showing a number
const priceFor = (service: Service): string[] => {
  if (dataBrokenAtLoad) {
    return [
      service.pricing.kind === "afterInspection"
        ? AFTER_INSPECTION_TEXT
        : STALE_TEXT,
    ];
  }
  const allPrices = describePrice(service, today, settings);
  // A stale price is one line of STALE_TEXT, not one per bike type
  if (service.pricing.kind !== "dependsOnBike" || allPrices === STALE_TEXT) {
    return [allPrices];
  }
  return BIKE_TYPES.map((bikeType) =>
    describePrice(service, today, settings, bikeType)
  );
};

getElement<HTMLUListElement>("#services .service-list").replaceChildren(
  ...Object.values(services).map((service) =>
    makeCard(service, priceFor(service))
  )
);

// "Prices last updated on 10 December 2026". The oldest confirmed date is
// used, so the prices never look fresher than they are. An unconfirmed price
// shows no number, so it has no date here. Left hidden when no price is
// confirmed, or the data has a problem, because then no numbers show
const oldestCheck = (): IsoDate | undefined => {
  const dates = Object.values(services).flatMap((service) => {
    const pricing = service.pricing;
    return pricing.kind === "afterInspection" ||
      pricing.checkedOn === "not confirmed"
      ? []
      : [pricing.checkedOn];
  });
  return dates.sort()[0];
};

const oldest = oldestCheck();
if (!dataBrokenAtLoad && oldest) {
  const updatedLine = getElement<HTMLParagraphElement>("#prices-updated");
  const date = new Date(oldest).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  updatedLine.textContent = `Prices last updated on ${date}.`;
  updatedLine.hidden = false;
}
