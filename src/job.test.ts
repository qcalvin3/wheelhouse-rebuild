import { describe, expect, it } from "@jest/globals";
import {
  AFTER_INSPECTION_TEXT,
  describePrice,
  STALE_TEXT,
} from "./data/describe-price";
import { services, settings } from "./data/services";
import { jobDetails, jobFor, priceWords, toBikeType, type Job } from "./job";

const TODAY = "2026-12-10";

// Prices as Kwame confirms them himself, so these tests don't depend on
// what is confirmed in services.ts today
const tuneUp = {
  ...services["tune-up"],
  pricing: { kind: "fixed", cedis: 80, checkedOn: TODAY },
} as const;
const rebuild = {
  ...services["full-rebuild"],
  pricing: { kind: "afterInspection" },
} as const;
const brakes = {
  ...services["brake-overhaul"],
  pricing: {
    kind: "dependsOnBike",
    cedis: { standard: 120, mountain: 150 },
    checkedOn: TODAY,
  },
} as const;

// What the card would say for a service, so these tests follow the data:
// confirming a price in services.ts changes both sides together
const cardPrice = (id: "brake-overhaul" | "tune-up", bike?: "mountain") =>
  describePrice(services[id], TODAY, settings, bike);

describe("jobFor", () => {
  it("needs a bike type before brakes or gears count as a job", () => {
    expect(jobFor("brake-overhaul", "", TODAY, false)).toBeNull();
    expect(jobFor("brake-overhaul", "mountain", TODAY, false)).toEqual({
      kind: "dependsOnBike",
      bike: "mountain",
      price: cardPrice("brake-overhaul", "mountain"),
    });
  });

  it("ignores a bike type for any other service", () => {
    expect(jobFor("tune-up", "mountain", TODAY, false)).toEqual({
      kind: "fixed",
      price: cardPrice("tune-up"),
    });
    expect(jobFor("full-rebuild", "", TODAY, false)).toEqual({
      kind: "afterInspection",
      price: AFTER_INSPECTION_TEXT,
    });
  });

  it("says 'Ask Kwame' for priced jobs when the data has a problem", () => {
    expect(jobFor("tune-up", "", TODAY, true)).toEqual({
      kind: "fixed",
      price: STALE_TEXT,
    });
    expect(jobFor("brake-overhaul", "mountain", TODAY, true)).toEqual({
      kind: "dependsOnBike",
      bike: "mountain",
      price: STALE_TEXT,
    });
    expect(jobFor("full-rebuild", "", TODAY, true)).toEqual({
      kind: "afterInspection",
      price: AFTER_INSPECTION_TEXT,
    });
  });

  it("knows 'Something else' and nothing picked", () => {
    expect(jobFor("something-else", "", TODAY, false)).toEqual({
      kind: "somethingElse",
    });
    expect(jobFor("", "", TODAY, false)).toBeNull();
    expect(jobFor("constructor", "", TODAY, false)).toBeNull();
  });
});

describe("priceWords", () => {
  // The EE06 complaint: a confirmed price read as firm, and Kwame charged
  // more once the bike was open. His prices are starting prices
  it("shows a confirmed price as a starting price, not a firm one", () => {
    const words = priceWords(tuneUp, TODAY, false);

    expect(words).toBe("From GH₵ 80");
  });

  it("shows the chosen bike's confirmed price as a starting price", () => {
    const words = priceWords(brakes, TODAY, false, "mountain");

    expect(words).toBe("From GH₵ 150 (mountain bike)");
  });

  it("says 'Ask Kwame' for a confirmed price when the data has a problem", () => {
    const words = priceWords(tuneUp, TODAY, true);

    expect(words).toBe(STALE_TEXT);
  });

  it("keeps a rebuild's own words when the data has a problem", () => {
    const words = priceWords(rebuild, TODAY, true);

    expect(words).toBe(AFTER_INSPECTION_TEXT);
  });
});

describe("toBikeType", () => {
  it("accepts only the two bike types, spelled as the form sends them", () => {
    const results = ["standard", "mountain", "Mountain", "bmx", ""].map(
      toBikeType
    );

    expect(results).toEqual([
      "standard",
      "mountain",
      undefined,
      undefined,
      undefined,
    ]);
  });
});

describe("jobDetails", () => {
  it("gives a fixed-price job a price line and no bike line", () => {
    const details = jobDetails({ kind: "fixed", price: "From GH₵ 80" });

    expect(details).toEqual([
      { key: "price shown", label: "Price shown", value: "From GH₵ 80" },
    ]);
  });

  it("names the bike and the price for brakes or gears", () => {
    const job: Job = {
      kind: "dependsOnBike",
      bike: "mountain",
      price: "GH₵ 150 (mountain bike)",
    };
    expect(jobDetails(job)).toEqual([
      { key: "bike", label: "Bike", value: "Mountain bike" },
      {
        key: "price shown",
        label: "Price shown",
        value: "GH₵ 150 (mountain bike)",
      },
    ]);
  });
});

// These must stay impossible. If one ever compiles, @ts-expect-error itself
// becomes an error, so the type check fails
export const impossible: Job[] = [
  // @ts-expect-error -- a brake or gear job must name the bike
  { kind: "dependsOnBike", price: "GH₵ 150" },
  // @ts-expect-error -- a job priced after inspection can't show a number
  { kind: "afterInspection", price: "GH₵ 350" },
  // @ts-expect-error -- a fixed-price job can't carry a bike
  { kind: "fixed", bike: "mountain", price: "GH₵ 80" },
  // @ts-expect-error -- "Something else" has no price to show
  { kind: "somethingElse", price: "GH₵ 80" },
];
