# EE06: Emmanuel's write-up

## 1. Investigation: did the site show a firm price?

### What the customer reported

A customer said the site showed him an actual price, not a "from" price, and Kwame charged more once he had opened the bike.

### What I tried

I confirmed the prices locally, as Kwame would (tyre 60, tune-up 80, brakes 120/150, gears 150/180, all dated today), then changed one thing at a time.

| #   | What I did                                                   | What I saw                                                                                                                            |
| --- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Looked at the tune-up card                                   | "GH₵ 80", with no "From"                                                                                                              |
| 2   | Looked at the brakes card                                    | "GH₵ 120 (standard bike)" and "GH₵ 150 (mountain bike)", with no "From"                                                               |
| 3   | Looked at the full rebuild and custom build cards            | "Kwame prices this once he has seen what's needed" and an "Ask for a quote" link. No number                                           |
| 4   | Picked Full rebuild in the form                              | "Price: Kwame prices this once he has seen what's needed". No number                                                                  |
| 5   | Picked Brake overhaul: no bike, then Standard, then Mountain | "GH₵ 120 standard · GH₵ 150 mountain", then "GH₵ 120 (standard bike)", then "GH₵ 150 (mountain bike)"                                 |
| 6   | Read "How it works" and "Why riders trust Wheelhouse"        | "Kwame inspects it and calls or messages you with the problem and the price" and "We agree the price with you before any work starts" |
| 7   | Looked at the old site (before EE05)                         | Every price started with "From": From GH₵ 60, 80, 120, 150 and 350                                                                    |
| 8   | Set the tune-up's date to 60, then 61 days ago               | 60 days: still "GH₵ 80". 61 days: "Ask Kwame for today's price"                                                                       |
| 9   | Set the tune-up's price to 0                                 | Every priced card says "Ask Kwame for today's price", and the "last updated" line disappears                                          |
| 10  | Read the hint under the bike question                        | "Standard means road, hybrid, BMX or kids' bikes."                                                                                    |

### What I found

- The two jobs that can't be priced until the bike is open, full rebuild and custom build, never show a number: not on the cards and not in the form (3, 4).
- The other four jobs show a plain price with no "From" (1, 2, 5). The old site put "From" in front of every price (7). So since EE05 the site does show "an actual price, not a from price", as the customer describes.
- The same page says the price comes after Kwame has inspected the bike (6). A flat "GH₵ 80" on the card and "the price comes after inspection" don't say the same thing.
- Old or broken prices are hidden, not shown wrong (8, 9).

### Verdict

I think it is **not settled yet, but the customer's description fits the site**: it shows a plain price, with no "from", for tyre, tune-up, brakes and gears, while the two jobs that really can't be priced up front never show a number. I checked every place a price appears with prices confirmed as Kwame would (1–5), the page's own wording (6), the old site (7), and what happens to old, broken and bike-dependent prices (8–10). I would change my mind if Kwame's email for this customer's request showed a full rebuild or custom build with a number under "Price shown". That would be a fault in the code, and I found no way to make it happen.

### What he most likely ran into

He most likely booked one of the four jobs that show a plain price, and Kwame found more work once the bike was open. Whether that plain price is wrong depends on Kwame. In EE05 we assumed those four jobs have fixed prices. If they can still go up once the bike is open, their cards need a "from" price, which is a decision for Kwame, not a fault in the code. A smaller possibility: he picked "standard" for a bike Kwame counts as a mountain bike, and saw the lower brake price (10).

To settle it, Kwame can check two things: the "Price shown" line in that customer's request email, if he used the form, and whether tune-ups, tyres, brakes and gears can cost more once the bike is open.

## 2. My tests on Calvin's code

All six tests below are new, and written by me. The tests that were already in the project are unchanged.

| Test                                                                   | File                                   | What it checks                                                                                                                                          |
| ---------------------------------------------------------------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| keeps a price on its 60th day and hides it on the 61st                 | `src/data/describe-price.test.ts`      | a price disappears exactly when the 60-day rule says, not a day early or late                                                                           |
| only offers days the shop is open                                      | `src/dropoff-days.test.ts` (new)       | a customer is never offered a day the shop is shut                                                                                                      |
| offers today a minute before closing time                              | `src/dropoff-days.test.ts` (new)       | a customer can still pick today until Kwame closes                                                                                                      |
| starts from tomorrow at closing time                                   | `src/dropoff-days.test.ts` (new)       | nobody can pick today once Kwame has closed                                                                                                             |
| never put a number on a job Kwame prices after inspection              | `src/service-cards.test.ts` (new)      | the full rebuild and custom build cards say "Kwame prices this once he has seen what's needed" and offer "Ask for a quote", never a number              |
| lists a price two weeks before it goes, and not one that's still fresh | `scripts/price-reminder.test.ts` (new) | the Monday reminder warns Kwame two weeks before a price disappears and lists unconfirmed prices, but leaves out fresh prices and after-inspection jobs |

**Mocks.** The reminder test mocks three things the script reads or writes: the clock (`Date.now`), Kwame's data (two prices confirmed on chosen dates, the rest as in `services.ts`), and `console.log`, which is how the script hands its text to GitHub. The other tests take their inputs directly and need no mock.

**How I know each one would fail.** I broke Calvin's code on purpose, once per change, and each time one of these tests went red:

- hiding a price a day early (`>=` instead of `>`), keeping it a day late, and showing 80 as 800
- offering a closed day, still offering today at closing time, and dropping today before closing
- changing the "Ask for a quote" link
- the reminder listing every price whether due or not, checking today instead of two weeks ahead, warning one week ahead instead of two, skipping unconfirmed prices, and listing after-inspection jobs

Calvin's review found two tests that stayed green when the code broke: the reminder, and a price dated today being refused. I reproduced his breaks, fixed both tests, and checked that they now fail.

My investigation found no fault in the code itself (section 1), so there is no failing test followed by a fix.

## 3. What my tests protect, and what they don't

**They protect** the behaviours in section 2: when a price disappears, which drop-off days are offered, that after-inspection cards never show a number, and what the Monday reminder lists.

**What could still break without any test noticing:**

- If tyre, tune-up, brakes or gears can really cost more once the bike is open, nothing would notice. My tests check that the site shows the price it is given, not that the price is final. This is where the customer's complaint sits (section 1).
- If a customer leaves the page open for days, nothing would notice that "today" is only worked out when the page loads (`page-data.ts`). A price could stay on screen past its 60 days until the page is reloaded.
- If the "Prices last updated on…" line showed the wrong date, nothing would notice.
- If the repairs section, the opening hours, the storage fee or the stock list showed the wrong text, nothing would notice. None of my tests open those parts of the page.
- If the reminder stopped running on Mondays, or GitHub stopped opening the issue, nothing would notice. My test only checks the text the script prints.
- If someone removed the data check from CI (`ci.yml`), nothing would notice.
- If a price was dated in the future, for example 2027 typed for 2026, nothing would notice: `checkData` refuses it, but no test checked that. **My extra test (section 4) now covers this.**

**The gap I would close first:** a page left open for days. It matches the brief's "a page they had open from days earlier", and it can keep showing a price after its 60 days.

## 4. My extra test

**refuses a price dated in the future, but not one dated today** (`src/data/check.test.ts`)

**What it protects:** Kwame typing the wrong year when he confirms a price. "2027-12-10" instead of "2026-12-10" is a real date, so the real-date check lets it through, and the 60-day rule would count it as fresh for over a year. Customers would keep seeing that price long after it should have been hidden. It also checks the other side: a price dated today, the date Kwame types every time he confirms one, must be accepted. If today were refused, `checkData` would flag it and every price on the site would be hidden. I removed the future-date check, and separately made it refuse today: both turned this test red.

**Why it was worth adding:** Kwame now updates prices himself, so a mistyped date is one of the likeliest mistakes. This one would quietly undo the 60-day rule that keeps old prices off the site, and neither of us had covered it.
