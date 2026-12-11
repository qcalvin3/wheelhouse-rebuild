// Improvement C (Emmanuel), on the page: picking a service shows its price,
// in the same words as its card, and brakes or gears ask for the kind of
// bike so the line can show that bike's price.
import { AFTER_INSPECTION_TEXT, describePrice } from "./data/describe-price";
import { services, settings } from "./data/services";
import { BIKE_TYPES } from "./data/types";
import { clearError } from "./form-checks";
import { bikeField, fields, priceLine, requestForm } from "./form-elements";
import { BIKE_NAMES, jobFor, toBikeType, type Job } from "./job";
import { isServiceId, SOMETHING_ELSE } from "./service-choice";
import { todayInGhana } from "./today";

const NO_SERVICE_TEXT = "Pick a service to see its price.";

// The job picked in the form right now (the rules are in job.ts)
export const pickedJob = (): Job | null =>
  jobFor(fields.service.value, fields.bike.value, todayInGhana());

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
    clearError("bike");
  }

  if (service) {
    const bike = toBikeType(fields.bike.value);
    showPrice(describePrice(service, todayInGhana(), settings, bike));
  } else if (choice === SOMETHING_ELSE) {
    showPrice(AFTER_INSPECTION_TEXT);
  } else {
    priceLine.textContent = NO_SERVICE_TEXT;
  }
};

export const setUpPriceLine = (): void => {
  fields.bike.replaceChildren(
    new Option("Choose a bike type", ""),
    ...BIKE_TYPES.map((type) => new Option(BIKE_NAMES[type], type))
  );
  fields.service.addEventListener("change", update);
  fields.bike.addEventListener("change", update);
  // reset() doesn't fire "change", and the fields are only cleared after
  // its event, so update once it has finished
  requestForm.addEventListener("reset", () => {
    setTimeout(update);
  });
  update();
};
