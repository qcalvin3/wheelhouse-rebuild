// The shape of Wheelhouse's data, agreed for both EE05 branches.
// A value is the actual thing (120); a type is the rule it must follow (number).

// "standard" covers road, hybrid, BMX and kids' bikes. The list is written
// once here and BikeType is made from it, so code that goes through every
// bike type can't miss one that is added later
export const BIKE_TYPES = ["standard", "mountain"] as const;
export type BikeType = (typeof BIKE_TYPES)[number];

// A calendar date written as "2026-12-03". The start-up check confirms it is a real date
export type IsoDate = `${number}-${number}-${number}`;

// When Kwame last confirmed a price, or "not confirmed"
export type CheckedOn = IsoDate | "not confirmed";

// A price only exists once Kwame has confirmed it: the number and the date
// come together. Until then there is no number at all, so an old price can't
// go live because someone changed only the date
export type Confirmation<Price> =
  | { readonly cedis: Price; readonly checkedOn: IsoDate }
  | { readonly cedis?: never; readonly checkedOn: "not confirmed" };

// The three ways a job can be priced. "kind" says which one this is
export type Pricing =
  | ({ readonly kind: "fixed" } & Confirmation<number>)
  | ({ readonly kind: "dependsOnBike" } & Confirmation<
      Readonly<Record<BikeType, number>>
    >)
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
