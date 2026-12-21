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

I looked at the site in different ways to see whether it ever shows a price without "From". Each row is one check, and I changed only one thing each time, so I would know what made any difference.

| #   | What I checked                                                             | What I saw                                                                                                                                            |
| --- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | The live site on my laptop, in Chrome                                      | The tyre, tune-up, brakes and gears cards say "Ask Kwame for today's price". No number                                                                |
| 2   | The live site on a phone-sized screen                                      | The same on all four cards                                                                                                                            |
| 3   | The live site in Firefox                                                   | The same on all four cards                                                                                                                            |
| 4   | The form on the live site, with "Basic tune-up" picked                     | "Price: Ask Kwame for today's price"                                                                                                                  |
| 5   | Which version of the site was live on which date, from the release history | Until 10 December, the old site: every price started with "From". From 14 December, the new site: no price has been confirmed yet, so no number shows |
