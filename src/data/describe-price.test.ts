import { describe, expect, it } from "@jest/globals";
import {
  AFTER_INSPECTION_TEXT,
  describePrice,
  STALE_TEXT,
} from "./describe-price";
import { services, settings } from "./services";

const TODAY = "2026-12-10";
const LATER = "2027-03-01"; // more than 60 days after TODAY

// Every test brings its own pricing, so confirming a real price in
// services.ts never changes these results
const unconfirmed = {
  ...services["tune-up"],
  pricing: { kind: "fixed", checkedOn: "not confirmed" },
} as const;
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
const rebuild = {
  ...services["full-rebuild"],
  pricing: { kind: "afterInspection" },
} as const;

describe("describePrice", () => {
  it("never shows a price Kwame hasn't confirmed", () => {
    expect(describePrice(unconfirmed, TODAY, settings)).toBe(STALE_TEXT);
  });

  it("shows a confirmed fixed price as a starting price", () => {
    expect(describePrice(tuneUp, TODAY, settings)).toBe("From GH₵ 80");
  });

  it("shows every bike's price on a card", () => {
    expect(describePrice(brakes, TODAY, settings)).toBe(
      "From GH₵ 120 standard · From GH₵ 150 mountain"
    );
  });

  it("shows one price once the bike type is known", () => {
    expect(describePrice(brakes, TODAY, settings, "mountain")).toBe(
      "From GH₵ 150 (mountain bike)"
    );
  });

  it("never shows a number for a job priced after inspection", () => {
    expect(describePrice(rebuild, TODAY, settings)).toBe(AFTER_INSPECTION_TEXT);
  });

  it("hides a price once it is out of date, or unreadable", () => {
    expect(describePrice(tuneUp, LATER, settings)).toBe(STALE_TEXT);
    const unreadable = {
      ...tuneUp,
      pricing: { ...tuneUp.pricing, checkedOn: "2026-13-45" },
    } as const;
    expect(describePrice(unreadable, TODAY, settings)).toBe(STALE_TEXT);
  });

  it("keeps a price on its 60th day and hides it on the 61st", () => {
    const sixtyDays = { ...settings, priceStaleAfterDays: 60 };
    const day60 = {
      ...tuneUp,
      pricing: { ...tuneUp.pricing, checkedOn: "2026-10-11" },
    } as const;
    const day61 = {
      ...tuneUp,
      pricing: { ...tuneUp.pricing, checkedOn: "2026-10-10" },
    } as const;
    expect(describePrice(day60, TODAY, sixtyDays)).toMatch(/GH₵ 80$/);
    expect(describePrice(day61, TODAY, sixtyDays)).toBe(STALE_TEXT);
  });
});
