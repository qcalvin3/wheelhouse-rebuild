# EE06: Calvin's write-up

## 1. Investigation: did the site show a firm price?

### The report

A customer told Kwame that the site showed him an actual price, not a "from" price (a starting price, like the old site's "From GH₵ 80"), and that Kwame charged more once he had opened the bike.

### What I know, and what I don't

Before opening the project, I split the report into what was said, what is tempting to assume, and what nobody knows yet.

| What was said                                        | What is tempting to assume                           | What nobody knows yet                                                                                                                                                                                                                                                                                                                                                         |
| ---------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| The site showed an actual price, not a "from" price. | The price code is broken and shows the wrong number. | 1. Which job he booked. Rebuilds and custom builds show no number at all.<br>2. Where he saw the number: a service card, the price line in the form, or the "Price shown" line after sending.<br>3. Which bike type he picked. Brakes and gears have a standard and a mountain price.<br>4. When he looked: on the old site, which said "From", or a page left open for days. |
| Kwame charged more once he had opened the bike.      | The site promised a fixed price for every job.       | 5. How much more, and whether it was for the same job or for extra work found inside.<br>6. Whether Kwame's prices for these jobs can go up after he opens the bike. That's a question for Kwame, not the code.<br>7. Whether he used the form, so Kwame's email shows what price he saw.                                                                                     |

### What I checked

I looked at the site in different ways to see whether it ever shows a price without "From". Each row is one check, and I changed only one thing each time, so I would know what made any difference. Checks 1 to 5 use the real live site. Checks 6 to 10 use my own copy, with a price confirmed the way Kwame can now do it himself: the brief says the prices "are his to update now without asking anyone".

| #   | What I checked                                                                                                                                         | What I saw                                                                                                                                            |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The live site on my laptop, in Chrome                                                                                                                  | The tyre, tune-up, brakes and gears cards say "Ask Kwame for today's price". No number                                                                |
| 2   | The live site on a phone-sized screen                                                                                                                  | The same on all four cards                                                                                                                            |
| 3   | The live site in Firefox                                                                                                                               | The same on all four cards                                                                                                                            |
| 4   | The form on the live site, with "Basic tune-up" picked                                                                                                 | "Price: Ask Kwame for today's price"                                                                                                                  |
| 5   | Which version of the site was live on which date, from the release history                                                                             | Until 10 December, the old site: every price started with "From". From 14 December, the new site: no price has been confirmed yet, so no number shows |
| 6   | My copy, with the tune-up confirmed at GH₵ 80                                                                                                          | The card says "GH₵ 80", with no "From", and "Prices last updated on 21 December 2026"                                                                 |
| 7   | The form on my copy, with "Basic tune-up" picked, then brakes confirmed at 120 and 150 with "Mountain bike" picked                                     | "Price: GH₵ 80", then "Price: GH₵ 150 (mountain bike)"                                                                                                |
| 8   | The message Kwame receives. I made the send fail on purpose (offline) and read the WhatsApp back-up message, which carries the same lines as his email | "Price shown: GH₵ 80"                                                                                                                                 |
| 9   | The page's own words about price                                                                                                                       | "Kwame inspects it and calls or messages you with the problem and the price." and "We agree the price with you before any work starts"                |
| 10  | A tab opened before Kwame changes a price (80 to 90)                                                                                                   | The open tab kept showing "GH₵ 80" until I reloaded it. A new tab showed "GH₵ 90"                                                                     |

### Where the "From" went

The release history shows two of my own EE05 commits, both on 10 December:

- `51265e9` "refactor(html): remove the hand-written copies the data replaced" removed the old cards, and with them every "From GH₵".
- `8b5a800` "feat(model): describe prices in words" made `describePrice` write a confirmed price as `GH₵ 80`, with no "From". The cards, the form's price line and Kwame's email all use it.

### What I found

- On the live site as it stands, the customer could not have seen a firm price. Before 14 December every price said "From". Since then no price has been confirmed, so none is shown (1 to 5).
- But the moment Kwame confirms a price, which the brief says he now does himself, the site shows it as firm: on the card, in the form and in his own email (6 to 8).
- That contradicts both Kwame's old site, which put "From" on every priced job, and the page's own words, which say the price is agreed after Kwame has seen the bike (9).
- A tab left open keeps showing the price it loaded with until it is reloaded (10). That can show an old price, but not a firm one where the site would otherwise say "From".

### Verdict

**A real fault: the site presents Kwame's starting prices as firm prices.** I can make it happen every time: confirm any fixed or bike-dependent price, and the card, the form and Kwame's email all show "GH₵ 80" with no "From" (6 to 8). The cause is my own EE05 change, `8b5a800`, which wrote confirmed prices without "From" after `51265e9` removed the hand-written "From" prices. In EE05 we decided those four jobs had fixed prices, but Kwame's own site and the page's own words say they don't.

I think it is a real fault because I checked every version of the price wording: the old site said "From" on every priced job, the page itself says the price is agreed after Kwame sees the bike, and with a price confirmed, the card, the form and the email all showed a plain price with no "From". I would change my mind if Kwame says the tyre, tune-up, brake and gear prices are fixed and never go up once he opens the bike. Then "From" would be the wrong word, and the mistake would be in how we priced those jobs, not in the site.

This answers what Kwame asked: "I need to know it is not doing that to other people." It would have done it to every customer, from the first price he confirmed.

### What this customer most likely ran into

For this one customer, I can't show that the live site misled him, because no confirmed price has been live since the new site went up (1 to 5). The likeliest explanation is that he saw the old site before 14 December and remembered "From GH₵ 80" as "GH₵ 80". Kwame suggested this himself: "Maybe he misread it."

Kwame can settle it from his inbox. A request sent since 14 December has a "Price shown" line saying exactly what the form showed the customer. If this customer's request has no such line, he used the old site, which said "From".

Emma looked into the same report and reached "not settled yet". We agree on what the site does. We differ on whether showing a starting price as firm is a fault, or a decision for Kwame. I think Kwame has already decided, in his old site's wording.

## 2. The fault: failing test first, then the fix

1. `test(job): show a confirmed price as a starting price` adds two tests on Emma's `priceWords`, which feeds the form's price line and Kwame's email. Both failed: they expected "From GH₵ 80" and "From GH₵ 150 (mountain bike)", and got "GH₵ 80" and "GH₵ 150 (mountain bike)".
2. `fix(prices): show confirmed prices as starting prices` makes `describePrice` put "From" in front of every confirmed price. It also updates three older expectations in `describe-price.test.ts` that spelled out the firm wording. After the fix, the tune-up card reads "From GH₵ 80", the form reads "Price: From GH₵ 80", and Kwame's email says "Price shown: From GH₵ 80".

## 3. My tests on Emma's code

Emma's part is the change that makes the price follow the request: picking a service and a bike shows that job's price in the form, and the request sent to Kwame includes the bike and the price shown. It lives in `src/job.ts`, `src/service-choice.ts` and `src/price-line.ts`. Mine is the data model and the rest of the page, which Emma tested.

| Test                                                               | File                     | What it checks                                                                                         |
| ------------------------------------------------------------------ | ------------------------ | ------------------------------------------------------------------------------------------------------ |
| shows a confirmed price as a starting price, not a firm one        | `src/job.test.ts`        | a confirmed tune-up reads "From GH₵ 80" (the fault)                                                    |
| shows the chosen bike's confirmed price as a starting price        | `src/job.test.ts`        | brakes for a mountain bike read "From GH₵ 150 (mountain bike)"                                         |
| says 'Ask Kwame' for a confirmed price when the data has a problem | `src/job.test.ts`        | a problem anywhere in the data hides even a confirmed price                                            |
| keeps a rebuild's own words when the data has a problem            | `src/job.test.ts`        | a rebuild says "Kwame prices this once he has seen what's needed", never "Ask Kwame for today's price" |
| accepts only the two bike types, spelled as the form sends them    | `src/job.test.ts`        | "Mountain", "bmx" or nothing give no bike type                                                         |
| gives a fixed-price job a price line and no bike line              | `src/job.test.ts`        | Kwame's email for a tune-up says what price was shown, and names no bike                               |
| shows a confirmed price as a starting price                        | `src/price-line.test.ts` | the form's line reads "Price: From GH₵ 80"                                                             |
| asks which bike once brakes are picked                             | `src/price-line.test.ts` | the bike question appears for brakes, and can be answered                                              |
| shows only the chosen bike's price                                 | `src/price-line.test.ts` | with "Mountain bike" picked, only the mountain price shows                                             |
| gives 'Something else' Kwame's words, not a number                 | `src/price-line.test.ts` | "Something else" never shows a price                                                                   |

`price-line.test.ts` is an **integration test**: it runs `price-line.ts` on the real form, with `job.ts`, `describe-price.ts` and `service-options.ts` behind it.

**Mocks.** It replaces two things from outside Emma's code, and nothing inside it:

- `page-data.ts`: the day the page loaded, and whether the data check passed.
- `services.ts`: Kwame's data, with two prices confirmed as he would enter them.

**How I know each test would fail.** I broke Emma's code on purpose, one change at a time, and ran the suite each time:

| The change                                            | Which of my tests went red                                                                                             |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `describePrice` writes "GH₵ 80" again, with no "From" | both "starting price" tests in `job.test.ts`, and the "starting price" and "chosen bike" tests in `price-line.test.ts` |
| `priceWords` ignores a problem in the data            | "says 'Ask Kwame'…"                                                                                                    |
| `priceWords` loses its after-inspection check         | "keeps a rebuild's own words…"                                                                                         |
| `toBikeType` accepts any capitalisation               | "accepts only the two bike types…"                                                                                     |
| `jobDetails` gives a fixed job no lines               | "gives a fixed-price job a price line…"                                                                                |
| the price line drops its "Price: " label              | the three price line tests that read the line                                                                          |
| the bike question is never shown                      | "asks which bike…"                                                                                                     |
| the bike dropdown is never switched on                | "asks which bike…"                                                                                                     |
| the bike question shows for every service             | "shows a confirmed price as a starting price" in `price-line.test.ts`                                                  |
| the price line is never shown                         | "shows a confirmed price as a starting price" in `price-line.test.ts`                                                  |
| the price line ignores the bike picked                | "shows only the chosen bike's price"                                                                                   |
| "Something else" shows nothing                        | "gives 'Something else' Kwame's words…"                                                                                |

One thing this showed about the tests already in the project: when I made `priceWords` ignore a problem in the data, Emma's earlier test "says 'Ask Kwame' for priced jobs when the data has a problem" stayed green. Every real price is unconfirmed, so it says "Ask Kwame" anyway. My test uses a confirmed price, so it can tell the difference.

## 4. What my tests protect, and what they don't

**They protect** how a confirmed price is worded in the form and in Kwame's email (always "From"), the data-problem rule, the bike question and its price, "Something else", and the price line after a sent request.

**What could still break without any of my tests noticing:**

- If `form-send.ts` stopped putting the "Price shown" line in Kwame's email, nothing here would notice. I test the lines `jobDetails` makes, not the email that is sent. That line is how Kwame can tell next time who had it wrong.
- If a service card showed a confirmed price without "From", nothing here would notice. My tests check the words `describePrice` makes and the form's line, not the cards, and Emma's card test only covers jobs priced after inspection.
- If the form stopped refusing a brake or gear request with no bike (`form-checks.ts`), nothing here would notice, so a brake request could be sent without one. My tests check that the bike question appears and can be answered, not that the form insists on an answer.
- If `picked-job.ts` stopped passing the chosen bike to `jobFor`, nothing here would notice. Kwame's email would lose its bike and "Price shown" lines even when the customer picked a bike. I test `jobDetails` with jobs I build myself, not the job the form builds.
- If `page-data.ts` changed the names it exports, nothing here would notice. TypeScript doesn't check what a `jest.mock` returns, so my mock would still hand `price-line.ts` the old names.
- If Kwame decides some jobs really do have fixed prices, nothing here would notice that "From" is now wrong for them. My tests put "From" on every confirmed price, because that is Kwame's own wording today.
- If the price line stopped being read out by screen readers (its `aria-live`), or broke the layout, nothing here would notice.
- If a customer leaves the page open while Kwame changes a price, the tab keeps the old price until it is reloaded (check 10), and nothing here tests that.

**The gap I would close first:** the "Price shown" line in Kwame's email. It is the only record of what a customer was shown, and it is what would have settled this complaint.

## 5. My extra test

**forgets the last job's price once a sent request resets the form** (`src/price-line.test.ts`)

**What it protects:** after a confirmed send, `form-send.ts` resets the form, and "Send another request" brings back an empty form. Take a customer who books brakes for a mountain bike, then straight away books a second job, say a tune-up for another bike in the family. They must see "Pick a service to see its price.", not "Price: From GH₵ 150 (mountain bike)" beside an empty dropdown.

`price-line.ts` only gets this right because it waits for the reset to finish (`setTimeout`) before updating. The test uses Jest's fake timers to run that wait.

**Why it was worth adding:** neither of us had tested the price line at all before this week, and this path is easy to break without noticing. When I made the reset update the line straight away, or removed the reset listener, this test went red and every other test stayed green.
