// Improvement C (Emmanuel): the price follows the request. This file is the
// typed core, with no page code, so it can be tested on its own: which job
// the customer picked, and what Kwame's email says about it.
import {
  AFTER_INSPECTION_TEXT,
  describePrice,
  STALE_TEXT,
} from "./data/describe-price";
import { services, settings } from "./data/services";
import {
  BIKE_TYPES,
  type BikeType,
  type IsoDate,
  type Service,
} from "./data/types";
import { isServiceId, SOMETHING_ELSE } from "./service-choice";

// A dropdown value is text; this says which bike type it is, if any
export const toBikeType = (value: string): BikeType | undefined =>
  BIKE_TYPES.find((type) => type === value);

// How each bike type reads to a person. Record: a new bike type needs a name
export const BIKE_NAMES: Readonly<Record<BikeType, string>> = {
  standard: "Standard bike",
  mountain: "Mountain bike",
};

// A service's price in words, with the same rule as the cards: a wrong price
// is worse than no price, so if checkData found a problem in the data, a
// priced job only says "Ask Kwame for today's price"
export const priceWords = (
  service: Service,
  today: IsoDate,
  dataHasProblems: boolean,
  bike?: BikeType
): string => {
  if (service.pricing.kind === "afterInspection") {
    return AFTER_INSPECTION_TEXT;
  }
  return dataHasProblems
    ? STALE_TEXT
    : describePrice(service, today, settings, bike);
};

// The job as Kwame's email describes it. A bike-dependent job must say which
// bike, and no other job can, so a brake request never arrives without a bike
// and a tune-up request never arrives with one
export type Job =
  | {
      readonly kind: "dependsOnBike";
      readonly bike: BikeType;
      readonly price: string;
    }
  | { readonly kind: "fixed"; readonly price: string }
  // No number exists for these jobs, so the only allowed words are the card's
  | {
      readonly kind: "afterInspection";
      readonly price: typeof AFTER_INSPECTION_TEXT;
    }
  | { readonly kind: "somethingElse" };

// The job for a dropdown choice and a bike choice, or null when there isn't
// one yet: nothing picked, or brakes or gears with no bike chosen
export const jobFor = (
  choice: string,
  bikeChoice: string,
  today: IsoDate,
  dataHasProblems: boolean
): Job | null => {
  if (!isServiceId(choice)) {
    return choice === SOMETHING_ELSE ? { kind: "somethingElse" } : null;
  }
  const service = services[choice];
  const { kind } = service.pricing;
  if (kind === "afterInspection") {
    return { kind, price: AFTER_INSPECTION_TEXT };
  }
  if (kind === "dependsOnBike") {
    const bike = toBikeType(bikeChoice);
    if (!bike) {
      return null;
    }
    const price = priceWords(service, today, dataHasProblems, bike);
    return { kind, bike, price };
  }
  return { kind, price: priceWords(service, today, dataHasProblems) };
};

// What a person reads about the job: in Kwame's email (key), and in the
// WhatsApp text and the "Sent" view (label)
export type JobDetail = {
  readonly key: "bike" | "price shown";
  readonly label: string;
  readonly value: string;
};

export const jobDetails = (job: Job | null): JobDetail[] => {
  if (!job) {
    return [];
  }
  switch (job.kind) {
    case "dependsOnBike":
      return [
        { key: "bike", label: "Bike", value: BIKE_NAMES[job.bike] },
        { key: "price shown", label: "Price shown", value: job.price },
      ];
    case "fixed":
    case "afterInspection":
      return [{ key: "price shown", label: "Price shown", value: job.price }];
    case "somethingElse":
      return [];
    default: {
      const missed: never = job; // a new kind of job stops the build here
      return missed;
    }
  }
};
