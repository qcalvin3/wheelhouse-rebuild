// Integration tests: price-line.ts on the real form, with job.ts and
// describe-price.ts behind it. Kwame's data and the day the page loaded come
// from outside this file, so they are replaced; the price line's own logic
// is not.
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";

jest.mock("./page-data", () => ({
  today: "2026-12-21",
  dataBrokenAtLoad: false,
}));

// One confirmed fixed price and one confirmed bike price, as Kwame would
// enter them; every other service stays as it is in services.ts
jest.mock("./data/services", () => {
  const actual =
    jest.requireActual<typeof import("./data/services")>("./data/services");
  return {
    ...actual,
    services: {
      ...actual.services,
      "tune-up": {
        ...actual.services["tune-up"],
        pricing: { kind: "fixed", cedis: 80, checkedOn: "2026-12-21" },
      },
      "brake-overhaul": {
        ...actual.services["brake-overhaul"],
        pricing: {
          kind: "dependsOnBike",
          cedis: { standard: 120, mountain: 150 },
          checkedOn: "2026-12-21",
        },
      },
    },
  };
});

import { bikeField, fields, priceLine, requestForm } from "./form-elements";
// Fills the service dropdown from the data, as on the real page
import "./service-options";
import "./price-line";

// What a customer does: pick an option, which fires "change"
const pick = (field: HTMLSelectElement, value: string): void => {
  field.value = value;
  field.dispatchEvent(new Event("change"));
};

beforeEach(() => {
  fields.bike.value = "";
  pick(fields.service, "");
});

afterEach(() => {
  jest.useRealTimers();
});

describe("price line", () => {
  it("shows a confirmed price as a starting price", () => {
    pick(fields.service, "tune-up");

    expect(priceLine.textContent).toBe("Price: From GH₵ 80");
    expect(priceLine.hidden).toBe(false);
    expect(bikeField.hidden).toBe(true);
  });

  it("asks which bike once brakes are picked", () => {
    pick(fields.service, "brake-overhaul");

    expect(bikeField.hidden).toBe(false);
    expect(fields.bike.disabled).toBe(false);
  });

  it("shows only the chosen bike's price", () => {
    pick(fields.service, "brake-overhaul");

    pick(fields.bike, "mountain");

    expect(priceLine.textContent).toBe("Price: From GH₵ 150 (mountain bike)");
  });

  it("gives 'Something else' Kwame's words, not a number", () => {
    pick(fields.service, "something-else");

    expect(priceLine.textContent).toBe(
      "Price: Kwame prices this once he has seen what's needed"
    );
  });

  // Extra test: after a confirmed send, form-send.ts resets the form for the
  // next request. A customer booking a second job straight away must not see
  // the last job's price next to an empty dropdown
  it("forgets the last job's price once a sent request resets the form", () => {
    jest.useFakeTimers();
    pick(fields.service, "brake-overhaul");
    pick(fields.bike, "mountain");

    requestForm.reset();
    jest.runAllTimers();

    expect(priceLine.textContent).toBe("Pick a service to see its price.");
  });
});
