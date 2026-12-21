import { describe, expect, it } from "@jest/globals";
import { settings } from "./data/services";
import { nextOpenDays } from "./dropoff-days";

const WEEKDAYS = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"] as const;

// 14 December 2026 is a Monday. Ghana is on UTC all year
const MONDAY = "2026-12-14";

describe("nextOpenDays", () => {
  it("only offers days the shop is open", () => {
    const days = nextOpenDays(new Date(`${MONDAY}T09:00:00Z`));
    expect(days).toHaveLength(14);
    for (const day of days) {
      expect(settings.openDays).toContain(WEEKDAYS[day.getUTCDay()]);
    }
  });

  it("offers today a minute before closing time", () => {
    const closing = new Date(`${MONDAY}T${settings.closes}:00Z`);
    const minuteBefore = new Date(closing.getTime() - 60 * 1000);
    expect(nextOpenDays(minuteBefore)[0]?.toISOString()).toBe(
      `${MONDAY}T00:00:00.000Z`
    );
  });

  it("starts from tomorrow at closing time", () => {
    const closing = new Date(`${MONDAY}T${settings.closes}:00Z`);
    expect(nextOpenDays(closing)[0]?.toISOString()).toBe(
      "2026-12-15T00:00:00.000Z"
    );
  });
});
