import { describe, expect, it } from "vitest";
import {
  AFTER_INSPECTION_TEXT,
  describePrice,
  STALE_TEXT,
} from "./describe-price";
import { services, settings } from "./services";

const TODAY = "2026-12-10";
const LATER = "2027-03-01"; // more than 60 days after TODAY

// Kwame hasn't confirmed any price yet, so the tests confirm their own
const tuneUp = {
  ...services["tune-up"],
  pricing: { kind: "fixed", cedis: 80, checkedOn: TODAY },
} as const;
const brakes = {
  ...services["brake-overhaul"],
  pricing: {
    kind: "dependsOnBike",
    cedis: { standard: 120, mountain: 150 },
    checkedOn: TODAY,
  },
} as const;

describe("describePrice", () => {
  it("never shows a price Kwame hasn't confirmed", () => {
    expect(describePrice(services["tune-up"], TODAY, settings)).toBe(
      STALE_TEXT
    );
  });

  it("shows a confirmed fixed price", () => {
    expect(describePrice(tuneUp, TODAY, settings)).toBe("GH₵ 80");
  });

  it("shows every bike's price on a card", () => {
    expect(describePrice(brakes, TODAY, settings)).toBe(
      "GH₵ 120 standard · GH₵ 150 mountain"
    );
  });

  it("shows one price once the bike type is known", () => {
    expect(describePrice(brakes, TODAY, settings, "mountain")).toBe(
      "GH₵ 150 (mountain bike)"
    );
  });

  it("never shows a number for a job priced after inspection", () => {
    expect(describePrice(services["full-rebuild"], TODAY, settings)).toBe(
      AFTER_INSPECTION_TEXT
    );
  });

  it("hides a price once it is out of date, or unreadable", () => {
    expect(describePrice(tuneUp, LATER, settings)).toBe(STALE_TEXT);
    const unreadable = {
      ...tuneUp,
      pricing: { ...tuneUp.pricing, checkedOn: "2026-13-45" },
    } as const;
    expect(describePrice(unreadable, TODAY, settings)).toBe(STALE_TEXT);
  });
});
