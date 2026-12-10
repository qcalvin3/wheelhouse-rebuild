// The shape of Wheelhouse's data, agreed for both EE05 branches.
// A value is the actual thing (120); a type is the rule it must follow (number).

// "standard" covers road, hybrid, BMX and kids' bikes
export type BikeType = "standard" | "mountain";

// A calendar date written as "2026-12-03". The start-up check confirms it is a real date
export type IsoDate = `${number}-${number}-${number}`;

// When Kwame last confirmed a price. "not confirmed" means it was copied from
// the old site and he hasn't confirmed it yet, so the page doesn't show it
export type CheckedOn = IsoDate | "not confirmed";

// The three ways a job can be priced. "kind" says which one this is
export type Pricing =
  | {
      readonly kind: "fixed";
      readonly cedis: number;
      readonly checkedOn: CheckedOn;
    }
  | {
      readonly kind: "dependsOnBike";
      readonly cedis: Readonly<Record<BikeType, number>>;
      readonly checkedOn: CheckedOn;
    }
  | {
      readonly kind: "afterInspection";
      // never: no price or date can be attached, even through a variable
      readonly cedis?: never;
      readonly checkedOn?: never;
    };

export type ServiceId =
  | "tyre-tube"
  | "tune-up"
  | "brake-overhaul"
  | "gear-system"
  | "full-rebuild"
  | "custom-build";

export type Photo = {
  readonly src: string;
  readonly alt: string;
  readonly width: number;
  readonly height: number;
};

export type Service<Id extends ServiceId = ServiceId> = {
  readonly id: Id;
  readonly name: string; // shown to customers and in the request email
  readonly summary: string; // the short text on the card
  readonly explanation: string; // the longer text in the repairs section
  readonly photo: Photo;
  readonly pricing: Pricing;
};

// One entry per service id: none can be missing, and an entry's id must match its key
export type ServiceTable = { readonly [Id in ServiceId]: Service<Id> };

// "Also in stock": things to buy, not jobs to book
export type StockItem = { readonly name: string };

// The service dropdown: every service plus one choice that is not a service
export type ServiceChoice = ServiceId | "something-else";

export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

// A time of day on the 24-hour clock, like "08:00" or "17:30"
export type TimeOfDay = `${number}:${number}`;

export type ShopSettings = {
  readonly storageFeeCedisPerDay: number;
  readonly openDays: readonly Weekday[];
  readonly opens: TimeOfDay;
  readonly closes: TimeOfDay;
  readonly priceStaleAfterDays: number; // after this many days a price is no longer shown
};
