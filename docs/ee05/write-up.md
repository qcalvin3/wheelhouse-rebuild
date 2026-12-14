# EE05 Write-up: Describing Wheelhouse's Data

The page used to hold every service, price, opening hour and stock item as hand-written HTML. Kwame's prices move with the cost of parts, but changing one meant finding every place it was written, so in practice nobody did, and customers arrived expecting prices he no longer charged. Now all of it lives in one data file, `src/data/services.ts`, described by the types in `src/data/types.ts`, and the page is built from it.

This explains how we described that data, what each decision prevents, and where we chose to be strict or permissive.

## 1. What a service actually is

Before writing any types, we listed what Kwame actually does with each job, from the brief and from the old page:

- **Some jobs have a price he can quote straight away.** A tyre and tube, or a basic tune-up.
- **Some jobs have a price that depends on the bike.** Brakes and gears cost more on a mountain bike, which often has hydraulic brakes and more gears. On a road, hybrid, BMX or kids' bike the price is lower.
- **Some jobs cannot be priced until he has opened the bike up.** A full rebuild, or a custom build.

The old page showed all three the same way: a name, a description and a number. That is where the awkward conversations came from. So the most important decision was that **a service's price is not a number. It is one of three different things**, and the page must treat each one differently.

A service is therefore: an id, a name, a short summary for its card, a longer explanation for the repairs section, a photo, and a pricing that is exactly one of those three kinds.

## 2. The decisions and what each one prevents

| Decision                                                                                                                                                                                               | What it prevents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Pricing is one of three kinds: `fixed`, `dependsOnBike` or `afterInspection`.** Each kind has its own fields, and `kind` says which one it is.                                                       | A price written as an optional number would allow a "fixed" job with no price, which the page would show as "GH₵ undefined", or an inspection job with a number, which is the exact problem Kwame described. With three kinds, every job is honest about how it is priced, and the page code must handle all three (a missing case fails the build).                                                                                                                                                                                |
| **An `afterInspection` job cannot have a price or a date.** Its `cedis` and `checkedOn` are typed `never`.                                                                                             | Someone "helpfully" adding a guess price to a rebuild. The build refuses it, even if the object is built up in a variable first.                                                                                                                                                                                                                                                                                                                                                                                                    |
| **A `dependsOnBike` price must have both bike types.** It is a `Record<BikeType, number>`. The bike types are listed once, in `BIKE_TYPES`, and `BikeType` is made from that list.                     | A brake job showing only the standard price, so a mountain bike owner arrives expecting the lower number. Adding a third bike type is one edit to the list: the build then asks for its price in the data, and the cards list it without any other change.                                                                                                                                                                                                                                                                          |
| **A price only exists once Kwame has confirmed it.** A quoted job is either a number together with the date he confirmed it, or `"not confirmed"` with no number at all. Inspection jobs have neither. | A wrong price going live. Every price on the old site is one Kwame no longer charges, so every quoted job is `"not confirmed"` and its card says "Ask Kwame for today's price". Because an unconfirmed job can't hold a number, nobody can make an old price look confirmed by changing only its date: confirming a price means typing the number he gives and the date together. Writing a date for the old prices would have been a made-up fact. This is also what makes the price freshness improvement possible (section 4.1). |
| **A `dependsOnBike` price has one confirmation date for both bike types.**                                                                                                                             | Half-confirmed prices. Confirming a brake price means giving the standard and the mountain price together, so a brake price can't go live with only one bike type checked.                                                                                                                                                                                                                                                                                                                                                          |
| **Every service id must be in the table, and each entry's `id` must match its key.** `ServiceTable` is a mapped type over `ServiceId`.                                                                 | A service quietly disappearing from the cards, the dropdown and the repairs section because its entry was deleted. Or a copied entry keeping the wrong id, so "Ask for a quote" on one card picks a different service in the form.                                                                                                                                                                                                                                                                                                  |
| **The service dropdown only allows a real service id or `"something-else"`** (`ServiceChoice`).                                                                                                        | The form sending Kwame a service that does not exist. "Something else" is still allowed, because customers do bring jobs that are not on the list.                                                                                                                                                                                                                                                                                                                                                                                  |
| **Every service needs an explanation of at least 40 characters, and a photo with alt text and a size.**                                                                                                | The repairs section Kwame has asked for since the beginning having an empty entry, or a card with no photo, no description for screen readers, or a layout that jumps as the photo loads.                                                                                                                                                                                                                                                                                                                                           |
| **Photos are imported in the data file, not written as paths.**                                                                                                                                        | A misspelt file name. The build fails straight away, instead of the live site showing a broken image.                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **All data is `readonly`.**                                                                                                                                                                            | Page code changing a price while building the page, so the card and the request email show different numbers.                                                                                                                                                                                                                                                                                                                                                                                                                       |
| **Stock items are separate from services.**                                                                                                                                                            | Helmets and locks appearing as bookable jobs, or in the service dropdown.                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| **Opening days, opening hours, the storage fee and the price age limit are shop settings in the same file.**                                                                                           | The hours in the hero, the form note and the drop-off list disagreeing after one of them is changed. All of them now come from one place.                                                                                                                                                                                                                                                                                                                                                                                           |

### Where something may be missing, and where it may not

| Allowed to be missing                                                          | Why                                                                                               |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------- |
| **A price, until Kwame confirms it.** It is `"not confirmed"`, with no number. | We don't know today's prices. A missing price shows "Ask Kwame for today's price", never a guess. |
| **Any price or date on an after-inspection job.** Both are typed `never`.      | There is no price until Kwame has seen the bike.                                                  |
| **The drop-off day.** "Not sure yet" is one of the choices.                    | Customers can still walk in without booking a day.                                                |
| **The bike type, on anything except brakes and gears.**                        | It doesn't change the price, so asking would only slow the customer down.                         |

| Refused to be missing                                                   | What would happen otherwise                                                                    |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **The kind of pricing, on every service.**                              | The card couldn't tell whether to show a number or ask the customer to check with Kwame.       |
| **Both bike prices, once a bike-dependent price is confirmed.**         | A mountain bike owner would only see the standard price.                                       |
| **The date, whenever a price has a number.**                            | An old price could look confirmed forever.                                                     |
| **A name, summary, explanation, photo and alt text, on every service.** | An empty card, a blank entry in the repairs section, or a photo screen readers can't describe. |
| **The bike type, on a brake or gear request.**                          | Kwame couldn't tell which of the two prices the customer saw.                                  |

### What the types cannot catch, and what happens then

Some rules cannot be written as types, so `src/data/check.ts` checks them when the page loads:

- prices are whole numbers above 0;
- dates are real (not "2026-02-30") and not in the future;
- text is not empty and not a placeholder like "TBC" or "lorem";
- the shop opens before it closes, and no day is listed twice.

**If anything fails, no price is shown at all.** Every quoted job says "Ask Kwame for today's price" instead, and the problem is written to the browser console in plain words for whoever edits the data. We chose this because **a wrong price is worse than no price**: a customer who sees no price asks, and a customer who sees a wrong price arrives with the wrong expectation, which is the problem the brief describes.

This is deliberately broad: a problem in the opening hours also hides the brake price. Any problem means the last edit to the file wasn't checked, and we can't tell which other values in that same edit were mistyped, so we don't trust any price from it. The cost is a phone call until the edit is fixed, and the console message says exactly what to fix.

The same checks also run in CI on every push and pull request (`scripts/check-data.ts`), so a bad edit to the data fails the pull request before it can reach the site. And a date that can't be read always counts as out of date, in the page, the check and the weekly reminder, so it can never make a price look fresh.

## 3. Where we were strict and where we were permissive

We were strict where a mistake reaches a customer as a wrong expectation: the kind of pricing, both bike prices, a confirmation date on every price, and no price on inspection jobs. Each of those, if allowed through, recreates the awkward conversation before Kwame has even looked at the bike.

**We also dropped "From".** The old page said "From GH₵ 60" on every card, which told customers any price could go up. Now a number only appears once Kwame has confirmed it as the price for that kind of job, so a `fixed` price means exactly that. Keeping "From" would undo the difference between the three kinds. If a job can really cost more than its quoted price, it belongs in a different kind, not behind a vaguer word.

We were deliberately permissive where being strict would cost more than it saves:

| Permissive on purpose                                                                                   | Why                                                                                                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Names, summaries and explanations are plain text.** Only empty and placeholder text is refused.       | The wording is Kwame's. Any rule about content would stop him saying something true in his own words.                                                                                                                                                                                           |
| **Prices are plain numbers in the type.** "Whole and above 0" is checked when the page loads and in CI. | TypeScript has no type for "a whole number above 0". Faking one with type tricks would make every price edit harder for no extra safety, because the runtime check catches it anyway.                                                                                                           |
| **`IsoDate` and `TimeOfDay` only check the shape** (`number-number-number` and `number:number`).        | The type catches "10 Dec" or "8am" while typing. Whether a date is real, or a time like "99:99" exists, is checked at runtime and in CI, where it can be checked properly. A "branded" type that only `check.ts` could create would add ceremony to every edit of the data for no extra safety. |
| **`openDays` can be any days of the week.**                                                             | Kwame might close on Saturdays one month. That is a real change the data should allow without a developer.                                                                                                                                                                                      |
| **"Standard" covers road, hybrid, BMX and kids' bikes.**                                                | It is our reading of the brief, where some jobs are "fixed-price only for certain kinds of bike and go up for others". Splitting them would mean four prices nobody has said are different. The services section says what "standard" means.                                                    |

### What we knowingly still allow

These are known and accepted for now, not missed:

- **No price is confirmed yet**, so every quoted card currently says "Ask Kwame for today's price". That is the honest state until Kwame confirms them. Each confirmation is one edit: the price and the date.
- **Without JavaScript, the hours and storage fee slots are empty**, so a few sentences read oddly, for example around the opening hours. The same build-time approach as below would fill them.
- **The drop-off list does not know about public holidays**, so Christmas Day can be picked. There is no holiday data yet.
- **Without JavaScript, the page shows no services, prices or form.** We chose one source of truth over a no-JavaScript fallback: if the script fails, the visitor sees no services, prices or hours and can't send the form. Notes in a `<noscript>` element give the phone number and WhatsApp link instead. Keeping a hand-written copy in the HTML would bring back the problem this work removes. The better alternative, now that there is a build step, would be to write the services into the HTML at build time from the same data, so the page also works without JavaScript. We haven't built that yet.
- **GitHub turns scheduled workflows off after 60 days with no activity** in a public repository, so the weekly reminder could stop without anyone noticing. If that happens, the page still fails safely: out-of-date prices show "Ask Kwame for today's price".
- **Which kind each job is, and what "standard" covers, are our reading** of the brief and the old page. Kwame should confirm them along with the prices. If brakes cost the same on every bike, that job moves from `dependsOnBike` to `fixed`, which is one edit to the data.
- **The repair explanations are drafts** written from the service descriptions. Kwame gives these explanations to customers every day, and his own words should replace ours.

## 4. The two improvements

### 4.1 Calvin: prices that go out of date say so

**What it does.** Every quoted price carries the date Kwame confirmed it, or `"not confirmed"`, and the shop settings say how long a confirmed price stays trustworthy (`priceStaleAfterDays`, 60 days for now). Three things follow from that:

1. **An unconfirmed or out-of-date price is never shown.** The card says "Ask Kwame for today's price" instead of a number.
2. **The page says how fresh the prices are.** "Prices last updated on …" sits under the cards, using the oldest confirmed date, so prices never look fresher than they are. While nothing is confirmed, the line is hidden.
3. **Kwame gets a reminder.** Every Monday, a GitHub Action checks the prices on `main`, the ones customers see, with the same rule the page uses. If any are unconfirmed or will go out of date within two weeks, it opens an issue called "Prices to confirm with Kwame", listing each price and the day it stops showing. Its first run will list every price, which is the first job to do.

**Why the old page could not do this.** A number typed into HTML has no date. Nothing could tell a price set last week from one set two years ago, which is how the site ended up showing prices Kwame no longer charges. Once each price is data with a date attached, the page can reason about its age.

**What it is worth to Kwame.**

- **No more arguments over old prices.** The brief's core problem is customers arriving with a number Kwame no longer charges. With this, the site can only show a price that has been confirmed recently. If he forgets, it shows an honest "ask me" instead of a wrong number.
- **He doesn't have to remember.** He mostly didn't update prices because it needed a developer. Now the reminder tells whoever maintains the site exactly which prices to check with him, and when. The update is two values in one file.
- **Customers can judge the price themselves.** The "last updated" date tells a customer how much to rely on the number before they make the trip to Adum.
- **It fails safely.** If the reminder is missed, the worst case is "Ask Kwame for today's price", which costs a phone call. The old worst case was a customer feeling misled at the counter.

### 4.2 Emmanuel: the price follows the request

**What it does.** When a customer picks a service in the request form, the form shows its price in the same words as its card. For brakes and gears it first asks "What kind of bike?", then shows that bike's price, and the form won't send until a bike is chosen. The bike and the price the customer saw then go into Kwame's email (`bike` and `price shown`), the WhatsApp fallback and the "Sent" summary. While a price is unconfirmed, out of date or the data has a problem, every one of those says "Ask Kwame for today's price", exactly like the card.

**Why the old page could not do this.** The prices were text typed into the cards, so the form had no way to know what a service cost. Showing it in the form would have meant typing every price a second time, and two copies drift apart, which is the brief's problem all over again. Now one function, `describePrice`, turns the data into words for both the cards and the form.

**How it is described, and what each decision prevents.**

- **The request is a union (`Job` in `src/job.ts`).** A brake or gear job must name the bike, and no other job can carry one. Without it, a brake request could reach Kwame with no bike, and he couldn't tell which of two prices the customer saw.
- **An after-inspection job can only hold the card's own sentence** (`typeof AFTER_INSPECTION_TEXT`), so a number can't sneak onto a job Kwame can't price yet.
- **The form uses the cards' rule for bad data** (`priceWords`): if `checkData` finds a problem, no number is shown anywhere, so the page can't give two answers.
- **A `never` check in `jobDetails`** means a new kind of job can't reach the email unhandled, and `job.test.ts` lists jobs that must never compile, so loosening the type fails the type check.

We were permissive in one place: the price on a fixed or bike-dependent job is plain text. It always comes from `describePrice`, and a stricter type would mean changing that shared function's return type for no change in what customers see.

**What it is worth to Kwame.**

- **He knows what the customer expects before the bike arrives.** If a price has changed, or the customer was told to ask, he can call ahead instead of surprising them at the counter.
- **Customers know before booking** whether a job has a price up front, which is what Kwame asked for: "I would rather be honest about it up front."
- **No back-and-forth about the bike.** The request already says whether it's a standard or a mountain bike, so he knows which price applies.

## 5. Bringing the existing code over

- **Every script is now TypeScript.** The old 511-line `script.js` is split into modules of under 200 lines each in `src/`, one per part of the page, and `allowJs` is switched off, so nothing untyped is left.
- **The hand-written copies are gone.** The service cards, the service dropdown, the repairs section, the opening hours, the storage fee and the stock list are all built from the data. Nothing on the page repeats a price.
- **The build checks the types and the data.** `npm run build` runs `tsc --noEmit` before `vite build`, because Vite removes types without checking them, and CI also runs the data check described in section 2. ESLint uses `typescript-eslint`'s strict rules for `.ts` files, and CI runs formatting, linting, the unit tests (Vitest) and the build on every pull request.
- **The live site is deployed from the build.** GitHub Pages used to serve the repository's files as they were. Browsers cannot run `.ts` files, so a workflow now builds the site and publishes the `dist/` folder from `main`.
- **The EE04 review points are done.** The message box now needs at least 14 characters, form fields show focus by deepening their own border instead of adding a ring, the menu marks the section on screen with `aria-current`, the drop-off day is a list of open days, so a Sunday can't be picked, the reference number ends in a short random code so two requests in the same minute can't share one, and the script is split into modules. The 200-line limit was for scripts; `css/styles.css` is still one stylesheet, organised by section.
