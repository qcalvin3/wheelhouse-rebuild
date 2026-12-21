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

This answers what Kwame asked: "I need to know it is not doing that to other people." It would have done it to every customer, from the first price he confirmed.

### What this customer most likely ran into

For this one customer, I can't show that the live site misled him, because no confirmed price has been live since the new site went up (1 to 5). The likeliest explanation is that he saw the old site before 14 December and remembered "From GH₵ 80" as "GH₵ 80". Kwame suggested this himself: "Maybe he misread it."

Kwame can settle it from his inbox. A request sent since 14 December has a "Price shown" line saying exactly what the form showed the customer. If this customer's request has no such line, he used the old site, which said "From".

Emma looked into the same report and reached "not settled yet". We agree on what the site does. We differ on whether showing a starting price as firm is a fault, or a decision for Kwame. I think Kwame has already decided, in his old site's wording.
