import { describe, expect, it } from "vitest";
import { describePrice, NO_PRICE_TEXT, STALE_TEXT } from "./describe-price";
import { services, settings } from "./services";

const FRESH = "2026-12-10"; // the day the prices were copied
const STALE = "2027-03-01"; // more than 60 days later

describe("describePrice", () => {
  it("shows a fixed price", () => {
    expect(describePrice(services["tune-up"], FRESH, settings)).toBe("GH₵ 80");
  });

  it("shows every bike's price on a card", () => {
    expect(describePrice(services["brake-overhaul"], FRESH, settings)).toBe(
      "GH₵ 120 standard · GH₵ 150 mountain"
    );
  });

  it("shows one price once the bike type is known", () => {
    expect(
      describePrice(services["brake-overhaul"], FRESH, settings, "mountain")
    ).toBe("GH₵ 150 for a mountain bike");
  });

  it("never shows a number for a job priced after inspection", () => {
    expect(describePrice(services["full-rebuild"], FRESH, settings)).toBe(
      NO_PRICE_TEXT
    );
  });

  it("hides a price nobody has confirmed in time", () => {
    expect(describePrice(services["tune-up"], STALE, settings)).toBe(
      STALE_TEXT
    );
    expect(
      describePrice(services["gear-system"], STALE, settings, "standard")
    ).toBe(STALE_TEXT);
  });
});
