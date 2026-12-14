// Improvement C (Emmanuel), on the page: picking a service shows its price,
// in the same words as its card, and brakes or gears ask for the kind of
// bike so the line can show that bike's price.
import { services } from "./data/services";
import { AFTER_INSPECTION_TEXT } from "./data/describe-price";
import { BIKE_TYPES } from "./data/types";
import { clearError } from "./form-checks";
import { bikeField, fields, priceLine, requestForm } from "./form-elements";
import { BIKE_NAMES, priceWords, toBikeType } from "./job";
import { dataBrokenAtLoad, today } from "./page-data";
import { isServiceId, SOMETHING_ELSE } from "./service-choice";

const NO_SERVICE_TEXT = "Pick a service to see its price.";

const showPrice = (words: string): void => {
  const price = document.createElement("strong");
  price.textContent = words;
  priceLine.replaceChildren("Price: ", price);
};

const update = (): void => {
  const choice = fields.service.value;
  const service = isServiceId(choice) ? services[choice] : null;

  // Brakes and gears ask which bike; every other choice switches it off
  const needsBike = service?.pricing.kind === "dependsOnBike";
  bikeField.hidden = !needsBike;
  fields.bike.disabled = !needsBike;
  if (!needsBike) {
    clearError(fields.bike);
  }

  if (service) {
    const bike = toBikeType(fields.bike.value);
    showPrice(priceWords(service, today, dataBrokenAtLoad, bike));
  } else if (choice === SOMETHING_ELSE) {
    showPrice(AFTER_INSPECTION_TEXT);
  } else {
    priceLine.textContent = NO_SERVICE_TEXT;
  }
};

fields.bike.replaceChildren(
  new Option("Choose a bike type", ""),
  ...BIKE_TYPES.map((type) => new Option(BIKE_NAMES[type], type))
);
fields.service.addEventListener("change", update);
fields.bike.addEventListener("change", update);
// reset() doesn't fire "change", and the fields are only cleared after its
// event, so update once it has finished
requestForm.addEventListener("reset", () => {
  setTimeout(update);
});
update();
// Shown only once it has its first words, so the live region is on the
// page before the customer changes anything
priceLine.hidden = false;
