import { describe, expect, it } from "vitest";
import { STALE_TEXT, AFTER_INSPECTION_TEXT } from "./data/describe-price";
import { jobDetails, jobFor, type Job } from "./job";

const TODAY = "2026-12-10";

describe("jobFor", () => {
  it("needs a bike type before brakes or gears count as a job", () => {
    expect(jobFor("brake-overhaul", "", TODAY)).toBeNull();
    expect(jobFor("brake-overhaul", "mountain", TODAY)).toEqual({
      kind: "dependsOnBike",
      bike: "mountain",
      price: STALE_TEXT, // no price is confirmed yet
    });
  });

  it("ignores a bike type for any other service", () => {
    expect(jobFor("tune-up", "mountain", TODAY)).toEqual({
      kind: "fixed",
      price: STALE_TEXT,
    });
    expect(jobFor("full-rebuild", "", TODAY)).toEqual({
      kind: "afterInspection",
      price: AFTER_INSPECTION_TEXT,
    });
  });

  it("knows 'Something else' and nothing picked", () => {
    expect(jobFor("something-else", "", TODAY)).toEqual({
      kind: "somethingElse",
    });
    expect(jobFor("", "", TODAY)).toBeNull();
    expect(jobFor("constructor", "", TODAY)).toBeNull();
  });
});

describe("jobDetails", () => {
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
  // @ts-expect-error -- a fixed-price job can't carry a bike
  { kind: "fixed", bike: "mountain", price: "GH₵ 80" },
  // @ts-expect-error -- "Something else" has no price to show
  { kind: "somethingElse", price: "GH₵ 80" },
];
