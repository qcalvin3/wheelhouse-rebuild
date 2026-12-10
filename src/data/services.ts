// Wheelhouse's services, stock and shop settings: the one place prices live.
// A price change is an edit here and a new checkedOn date; nothing on the page repeats it.
// Every price below was copied from the old site, which the brief says shows prices
// Kwame no longer charges, so each is "not confirmed" and the page shows "Ask Kwame
// for today's price" instead. When he confirms one, set its cedis and the date.
import type { ServiceTable, ShopSettings, StockItem } from "./types";

import tyrePhoto from "../../images/tyre.webp";
import tuneUpPhoto from "../../images/tune-up.webp";
import brakesPhoto from "../../images/brakes.webp";
import gearsPhoto from "../../images/gears.webp";
import rebuildPhoto from "../../images/rebuild.webp";
import customPhoto from "../../images/custom.webp";

export const services: ServiceTable = {
  "tyre-tube": {
    id: "tyre-tube",
    name: "Tyre and tube replacement",
    summary:
      "Front or rear tyre and tube. We carry most common sizes in stock.",
    explanation:
      "A flat that keeps coming back usually means a worn tyre or something still stuck in it. We check the tyre and rim, then fit a new tube, or a new tyre and tube, in a size that matches your wheel.",
    photo: {
      src: tyrePhoto,
      alt: "Bike tyres, an inner tube and repair tools on a workbench",
      width: 373,
      height: 249,
    },
    pricing: { kind: "fixed", cedis: 60, checkedOn: "not confirmed" },
  },
  "tune-up": {
    id: "tune-up",
    name: "Basic tune-up",
    summary:
      "Brake adjustment, gear indexing, tyre pressure check and general inspection. Most bikes done in under an hour.",
    explanation:
      "A tune-up keeps a bike that works well working well. We adjust the brakes and gears, set the tyre pressure, and look the bike over so small problems are found before they become big ones.",
    photo: {
      src: tuneUpPhoto,
      alt: "Mechanic in gloves servicing the chain and crank of a bike",
      width: 656,
      height: 437,
    },
    pricing: { kind: "fixed", cedis: 80, checkedOn: "not confirmed" },
  },
  "brake-overhaul": {
    id: "brake-overhaul",
    name: "Brake overhaul",
    summary:
      "Brake cable and pad replacement, lever adjustment and bleed for hydraulic systems.",
    explanation:
      "Brakes that squeal, feel soft or need a long pull on the lever are worn or out of adjustment. We replace the pads and cables, adjust the levers, and bleed hydraulic brakes, which mountain bikes often have.",
    photo: {
      src: brakesPhoto,
      alt: "Gloved hands adjusting a bike brake on the front wheel",
      width: 720,
      height: 480,
    },
    pricing: {
      kind: "dependsOnBike",
      // mountain: placeholder until Kwame confirms the price
      cedis: { standard: 120, mountain: 150 },
      checkedOn: "not confirmed",
    },
  },
  "gear-system": {
    id: "gear-system",
    name: "Gear system overhaul",
    summary:
      "Derailleur alignment, cable replacement, chain and cassette inspection. Includes a test ride.",
    explanation:
      "Gears that slip, jump or won't change cleanly usually need new cables or an aligned derailleur. We set them up again, check the chain and cassette for wear, and finish with a test ride.",
    photo: {
      src: gearsPhoto,
      alt: "Close-up of the rear gears and chain on a bike",
      width: 620,
      height: 413,
    },
    pricing: {
      kind: "dependsOnBike",
      // mountain: placeholder until Kwame confirms the price
      cedis: { standard: 150, mountain: 180 },
      checkedOn: "not confirmed",
    },
  },
  "full-rebuild": {
    id: "full-rebuild",
    name: "Full bike rebuild",
    summary:
      "Complete strip-down, clean, grease and rebuild. Best for bikes that have not been serviced in years.",
    explanation:
      "A full rebuild takes the whole bike apart, cleans and greases every part, and puts it back together. The price depends on which parts need replacing, so Kwame quotes it after opening the bike up.",
    photo: {
      src: rebuildPhoto,
      alt: "Every part of a bike laid out separately on the floor",
      width: 720,
      height: 480,
    },
    pricing: { kind: "afterInspection" },
  },
  "custom-build": {
    id: "custom-build",
    name: "Custom builds",
    summary:
      "Building a bike from scratch or upgrading parts. Get in touch to discuss what you have in mind.",
    explanation:
      "A custom build starts from what you want the bike to do. Kwame helps choose a frame and parts, and prices the build once the parts list is agreed.",
    photo: {
      src: customPhoto,
      alt: "Bare bike frame clamped on a workbench with a spirit level",
      width: 480,
      height: 320,
    },
    pricing: { kind: "afterInspection" },
  },
};

export const stock: readonly StockItem[] = [
  { name: "Lights" },
  { name: "Helmets" },
  { name: "Locks" },
  { name: "Pumps" },
  { name: "Basic spare parts" },
];

export const settings: ShopSettings = {
  storageFeeCedisPerDay: 10,
  openDays: ["mon", "tue", "wed", "thu", "fri", "sat"],
  opens: "08:00",
  closes: "17:30",
  // placeholder until Kwame says how often parts prices change
  priceStaleAfterDays: 60,
};
