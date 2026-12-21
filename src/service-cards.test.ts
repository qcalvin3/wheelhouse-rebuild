import { describe, expect, it } from "@jest/globals";
import { AFTER_INSPECTION_TEXT } from "./data/describe-price";
import { services } from "./data/services";
import "./service-cards";

describe("service cards", () => {
  it("never put a number on a job Kwame prices after inspection", () => {
    const cards = [...document.querySelectorAll(".service-card")];
    const afterInspection = Object.values(services).filter(
      (service) => service.pricing.kind === "afterInspection"
    );
    expect(afterInspection).not.toHaveLength(0);
    for (const service of afterInspection) {
      const card = cards.find(
        (each) => each.querySelector("h3")?.textContent === service.name
      );
      expect(card?.querySelector(".price")?.textContent).toBe(
        AFTER_INSPECTION_TEXT
      );
      expect(
        card?.querySelector(`a[data-service="${service.id}"]`)?.textContent
      ).toBe("Ask for a quote");
    }
  });
});
