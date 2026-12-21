import { describe, expect, it, jest } from "@jest/globals";

// One price confirmed 50 days before the Monday below, so it goes from the
// site in 11 days, and one confirmed 10 days before, so it is still fresh.
// Every other service stays as it is in services.ts
jest.mock("../src/data/services", () => {
  const actual = jest.requireActual<typeof import("../src/data/services")>(
    "../src/data/services"
  );
  return {
    ...actual,
    services: {
      ...actual.services,
      "tune-up": {
        ...actual.services["tune-up"],
        pricing: { kind: "fixed", cedis: 80, checkedOn: "2026-11-01" },
      },
      "brake-overhaul": {
        ...actual.services["brake-overhaul"],
        pricing: {
          kind: "dependsOnBike",
          cedis: { standard: 120, mountain: 150 },
          checkedOn: "2026-12-11",
        },
      },
    },
  };
});

import { services } from "../src/data/services";

describe("weekly price reminder", () => {
  it("lists a price two weeks before it goes, and not one that's still fresh", async () => {
    // The script reads the clock and prints the issue text
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2026-12-21T06:17:00Z"));
    const log = jest.spyOn(console, "log").mockImplementation(() => undefined);

    await import("./price-reminder");

    const issue = log.mock.calls.join("\n");
    expect(issue).toContain(
      `**${services["tune-up"].name}**: confirmed on 2026-11-01, hidden from 2027-01-01`
    );
    expect(issue).toContain(
      `**${services["tyre-tube"].name}**: not confirmed yet`
    );
    expect(issue).not.toContain(services["brake-overhaul"].name);
    expect(issue).not.toContain(services["full-rebuild"].name);
  });
});
