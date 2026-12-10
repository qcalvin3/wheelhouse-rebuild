import { describe, expect, it } from "vitest";
import { checkData } from "./check";
import { services, settings } from "./services";

const TODAY = "2026-12-10";

describe("checkData", () => {
  it("finds nothing wrong with Kwame's data", () => {
    expect(checkData(services, settings, TODAY)).toEqual([]);
  });

  it("catches what the types let through", () => {
    const broken = {
      ...services,
      "tune-up": {
        ...services["tune-up"],
        explanation: "...",
        pricing: { kind: "fixed", cedis: 59.5, checkedOn: "2026-02-30" },
      },
    } as const;
    expect(checkData(broken, settings, TODAY)).toEqual([
      "tune-up: explanation is empty or a placeholder",
      "tune-up: explanation is under 40 characters",
      "tune-up: every price must be a whole number above 0",
      "tune-up: checkedOn 2026-02-30 is not a real past date",
    ]);
  });

  it("checks the shop settings", () => {
    const broken = { ...settings, openDays: [], opens: "18:00" } as const;
    expect(checkData(services, broken, TODAY)).toEqual([
      "settings: the shop must be open at least one day",
      "settings: opens must be earlier than closes",
    ]);
  });
});
