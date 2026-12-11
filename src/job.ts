// Improvement C (Emmanuel): the price follows the request. This file is the
// typed core, with no page code, so it can be tested on its own: which job
// the customer picked, and what Kwame's email says about it.
import { describePrice } from "./data/describe-price";
import { services, settings } from "./data/services";
import {
  BIKE_TYPES,
  type BikeType,
  type IsoDate,
  type ServiceId,
} from "./data/types";

// hasOwn, not "in": "in" also finds names every object inherits, like
// "constructor", and this predicate must only say yes to real ids
export const isServiceId = (value: string): value is ServiceId =>
  Object.hasOwn(services, value);

// A dropdown value is text; this says which bike type it is, if any
export const toBikeType = (value: string): BikeType | undefined =>
  BIKE_TYPES.find((type) => type === value);

// How each bike type reads to a person. Record: a new bike type needs a name
export const BIKE_NAMES: Readonly<Record<BikeType, string>> = {
  standard: "Standard bike",
  mountain: "Mountain bike",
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
  | { readonly kind: "fixed" | "afterInspection"; readonly price: string }
  | { readonly kind: "somethingElse" };

// The job for a dropdown choice and a bike choice, or null when there isn't
// one yet: nothing picked, or brakes or gears with no bike chosen
export const jobFor = (
  choice: string,
  bikeChoice: string,
  today: IsoDate
): Job | null => {
  if (!isServiceId(choice)) {
    return choice === "something-else" ? { kind: "somethingElse" } : null;
  }
  const service = services[choice];
  const { kind } = service.pricing;
  if (kind === "dependsOnBike") {
    const bike = toBikeType(bikeChoice);
    if (!bike) {
      return null;
    }
    const price = describePrice(service, today, settings, bike);
    return { kind, bike, price };
  }
  return { kind, price: describePrice(service, today, settings) };
};

// What a person reads about the job: in Kwame's email (key), and in the
// WhatsApp text and the "Sent" view (label)
export type JobDetail = {
  readonly key: "bike" | "price";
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
        { key: "price", label: "Price shown", value: job.price },
      ];
    case "fixed":
    case "afterInspection":
      return [{ key: "price", label: "Price shown", value: job.price }];
    case "somethingElse":
      return [];
    default: {
      const missed: never = job; // a new kind of job stops the build here
      return missed;
    }
  }
};
