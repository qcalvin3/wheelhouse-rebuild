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
      'Service "tune-up" explanation still has placeholder text: "..."',
      'Service "tune-up" explanation is shorter than 40 characters',
      'Service "tune-up" price must be a whole number above 0: 59.5',
      'Service "tune-up" checkedOn is not a real date: "2026-02-30"',
    ]);
  });

  it("checks the shop settings", () => {
    const broken = { ...settings, openDays: [], opens: "18:00" } as const;
    expect(checkData(services, broken, TODAY)).toEqual([
      "Settings: openDays has no days",
      "Settings: opens must be earlier than closes",
    ]);
  });
});
