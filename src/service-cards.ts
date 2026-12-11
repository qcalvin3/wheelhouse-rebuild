// The service cards, drawn from src/data/services.ts. Names, photos, text
// and prices all come from the data, so a price change is one edit there.
import { describePrice } from "./data/describe-price";
import { services, settings } from "./data/services";
import type { IsoDate, Service } from "./data/types";
import { todayInGhana } from "./today";

// One card. textContent everywhere: the data is only ever shown as text
const makeCard = (service: Service, today: IsoDate): HTMLLIElement => {
  const card = document.createElement("li");
  card.className = "service-card";

  const title = document.createElement("h3");
  title.textContent = service.name;

  const photo = document.createElement("img");
  photo.className = "service-photo";
  photo.src = service.photo.src;
  photo.alt = service.photo.alt;
  // width and height let the browser keep the space before the photo loads
  photo.width = service.photo.width;
  photo.height = service.photo.height;
  photo.loading = "lazy";

  const summary = document.createElement("p");
  summary.textContent = service.summary;

  const price = document.createElement("p");
  price.className = "price";
  price.textContent = describePrice(service, today, settings);

  card.append(title, photo, summary, price);

  // A job with no price up front gets a way to ask for one
  if (service.pricing.kind === "afterInspection") {
    const link = document.createElement("a");
    link.href = "#request";
    link.dataset.service = service.id;
    link.textContent = "Ask for a quote";
    const action = document.createElement("p");
    action.className = "price-action";
    action.append(link);
    card.append(action);
  }
  return card;
};

export const drawServiceCards = (): void => {
  const list = document.querySelector("#service-list");
  if (!list) {
    return;
  }
  const today = todayInGhana();
  list.replaceChildren(
    ...Object.values(services).map((service) => makeCard(service, today))
  );
};
