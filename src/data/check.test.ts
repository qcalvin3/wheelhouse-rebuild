import { describe, expect, it } from "@jest/globals";
import { checkData } from "./check";
import { services, settings } from "./services";

// Kwame's live data is checked against the real date by scripts/check-data.ts
// on #20. These tests only prove the checks catch what the types let through,
// so they look for their own problems and ignore anything else in the data
const TODAY = "2026-12-10";

describe("checkData", () => {
  it("catches what the types let through", () => {
    const broken = {
      ...services,
      "tune-up": {
        ...services["tune-up"],
        explanation: "...",
        pricing: { kind: "fixed", cedis: 59.5, checkedOn: "2026-02-30" },
      },
    } as const;
    expect(checkData(broken, settings, TODAY)).toEqual(
      expect.arrayContaining([
        'Service "tune-up" explanation still has placeholder text: "..."',
        'Service "tune-up" explanation is shorter than 40 characters',
        'Service "tune-up" price must be a whole number above 0: 59.5',
        'Service "tune-up" checkedOn is not a real date: "2026-02-30"',
      ])
    );
  });

  it("checks the shop settings", () => {
    const broken = { ...settings, openDays: [], opens: "18:00" } as const;
    expect(checkData(services, broken, TODAY)).toEqual(
      expect.arrayContaining([
        "Settings: openDays has no days",
        "Settings: opens must be earlier than closes",
      ])
    );
  });

  it("refuses a price dated in the future, but not one dated today", () => {
    // A year typed wrong (2027 for 2026) is still a real date. Without this
    // check the card would show that price for over a year, not 60 days.
    // Today is the date Kwame types every time he confirms a price
    const typo = {
      ...services,
      "tune-up": {
        ...services["tune-up"],
        pricing: { kind: "fixed", cedis: 80, checkedOn: "2027-12-10" },
      },
    } as const;
    const confirmedToday = {
      ...services,
      "tune-up": {
        ...services["tune-up"],
        pricing: { kind: "fixed", cedis: 80, checkedOn: TODAY },
      },
    } as const;
    expect(checkData(typo, settings, TODAY)).toContain(
      'Service "tune-up" checkedOn is in the future: "2027-12-10"'
    );
    expect(checkData(confirmedToday, settings, TODAY)).not.toContain(
      `Service "tune-up" checkedOn is in the future: "${TODAY}"`
    );
  });
});
