import { describe, expect, it, jest } from "@jest/globals";
import { services } from "../src/data/services";

describe("weekly price reminder", () => {
  it("lists every priced job that needs Kwame, and never one priced after inspection", async () => {
    // The script reads the clock and prints the issue text. In 2030 every
    // price is either unconfirmed or long out of date, whatever services.ts says
    jest.spyOn(Date, "now").mockReturnValue(Date.parse("2030-01-07T06:17:00Z"));
    const log = jest.spyOn(console, "log").mockImplementation(() => undefined);

    await import("./price-reminder");

    const issue = log.mock.calls.join("\n");
    for (const service of Object.values(services)) {
      if (service.pricing.kind === "afterInspection") {
        expect(issue).not.toContain(service.name);
      } else {
        expect(issue).toContain(`**${service.name}**`);
      }
    }
  });
});
