# EE04 write-up: making the request form reach Kwame

Calvin Quashie and Emmanuel Ephrim

> "I want someone to be able to come to the page, find what they need, and actually make contact. If they fill something in and it just disappears, I have lost a customer." (Kwame)

## 1. The problem

The Wheelhouse site showed everything but sent nothing. The message form, the quick links and the SMS button only opened WhatsApp or the texting app. If a customer closed WhatsApp, had no data, or used a laptop, Kwame never heard from them, and the page never said whether anything had happened.

## 2. What we found before changing anything

Before writing code, we walked through the live site and took "before" screenshots (`docs/ee04/evidence/before-01` to `before-06`). That gave eight findings:

| #   | Problem                                    | What the customer experienced                                           |
| --- | ------------------------------------------ | ----------------------------------------------------------------------- |
| 1   | Nothing was ever sent from the page        | If they closed WhatsApp or had no data, Kwame never heard               |
| 2   | A message of only spaces passed `required` | WhatsApp opened with an empty message (before-01)                       |
| 3   | The SMS button showed on laptops           | Chrome asked "Open Pick an app?", then nothing (before-02)              |
| 4   | No feedback anywhere                       | Coming back from WhatsApp, the page looked exactly the same (before-05) |
| 5   | "Ask for a quote" was plain text           | Styled like a link under "Get in touch", but not clickable (before-03)  |
| 6   | Nothing led to the message section         | The phone menu had no link to it (before-04)                            |
| 7   | One text box only                          | Kwame got no name, phone, service or day (before-06)                    |
| 8   | Nothing said when Kwame replies            | Someone sending at night could think it had failed                      |

We also clicked every other link and button once. Nothing else was broken.

## 3. What we built, and why

### 3.1 The request form

The form has six fields: name, phone, service, what's wrong, drop-off day (optional) and how Kwame should reply.

- **Every field has a visible `<label>`,** so tapping the label focuses the box and screen readers read it out.
- **`autocomplete="name"` and `autocomplete="tel"`** let a phone fill in the customer's own details.
- **The service options use the same names as the service cards,** and each option sends its visible text, so Kwame's email says "Brake overhaul", not a code.
- **The reply options are native radio buttons** in a `<fieldset>` with a `<legend>`, so they're read as one question.

**Customer experience:** Kwame gets everything he needs in the first message, instead of messaging back just to find out who it is and what they need.

### 3.2 Checking before sending

- **`novalidate`:** when the script starts, it sets `novalidate`, so our own messages replace the browser's pop-ups. If JavaScript doesn't run, `required` still stops an empty form.
- **`preventDefault()` and trimming:** on submit, `preventDefault()` stops the browser sending on its own, then every value is **trimmed**, so a box of spaces counts as empty. That fixes finding 2.
- **Ghana phone formats:** phone numbers are checked against 0 plus 9 digits, or 233 / +233 plus 9 digits, after removing spaces and dashes, so `024 400 0001` passes.
- **The drop-off day:**
  - It can't be in the past (the date picker greys out past days through `min`).
  - It can't be a Sunday, when the shop is closed.
  - A half-typed date (only the day, say) is caught with `validity.badInput`, because the box reports it as empty. Without this, a customer would think they'd given a day, and Kwame wouldn't get one.
- **Showing errors:**
  - Each error appears under its field as "!" plus words, so it never relies on colour alone.
  - The field gets `aria-invalid="true"` and is linked to its error with `aria-describedby`, so screen readers say what's wrong.
  - Focus moves to the first wrong field, and each error clears as soon as the field is fixed.

**Customer experience:** they see exactly what to fix, in plain words, next to the field.

### 3.3 Sending through Web3Forms

GitHub Pages only serves files, so the site can't send email by itself. Web3Forms receives the form, emails it to the shop's inbox, and replies saying whether that worked. The form's `action` points to Web3Forms with `method="POST"`, and the hidden fields hold the access key, the subject and a spam trap (`botcheck`).

With JavaScript, the form sends with `fetch`, using `async` / `await` to wait for the answer:

- **"Sent" only when Web3Forms confirms it:** `response.ok && result.success === true`. Anything else counts as failed.
- **`try` / `catch`:** no internet makes `fetch` throw, and the `catch` turns that into the failure message instead of a broken page.
- **`AbortController` with a 15-second `setTimeout`:** if there's no answer in 15 seconds, the form gives up and treats it as failed. The shorter `AbortSignal.timeout(15000)` doesn't exist before iOS 16, so on older iPhones every send would fail. `AbortController` works back to iOS 12, and the timer is cleared in `finally`.
- **No double sends:** the button is disabled while sending, and an `isSending` flag ignores a second tap.
- **The email subject** includes the request's reference number and the customer's name ("New repair request WH-051226-1656 from Ama"), so Kwame can scan and search his inbox.

**Customer experience:** they're never told "Sent" when nothing went.

### 3.4 Telling the customer what happened

- **Sending:** the button shows a small spinner and "Sending your request…", with a note to keep the page open.
- **Failed:** a white panel with a red border, an alert icon and "We couldn't send your request. Your details haven't been lost." Everything typed stays in the form.
  - Below it are **Try again** and **Send via WhatsApp instead**. The WhatsApp button opens WhatsApp with all the details already written, including the reference number. It's built with `encodeURIComponent`, so spaces, `&` and new lines survive in the link, and it's rebuilt whenever the form changes, so corrections made after the failure are included.
  - The panel is created fresh each time, so its short shake plays once per failure.
  - It sits in a `role="alert"` area, so it's read out once, and focus moves to **Try again**.
- **Sent:** the form is replaced by a confirmation: a green tick, "Request sent successfully!", and a summary starting with the **reference number**, then the service, the reply method and the drop-off day. The opening hours and **Send another request** follow.
  - Focus moves to the heading so it's read out, and on phones the confirmation is scrolled into view.
  - The form is cleared only after a confirmed send.
  - This also fixes finding 8, because the opening hours are shown both in the form and in the confirmation.

Animations are CSS only (150 to 300ms, a shake of at most 3px), and they're all switched off for people who set `prefers-reduced-motion`.

### 3.5 Fixing the dead ends

- **Menu:** a **Contact** link now leads to the section, on phones and laptops (finding 6). At 768px, five links didn't fit on one line, so from tablet width up each link gets `white-space: nowrap` and 8px side padding instead of 16px. The shorter label was also needed. All five links now stay on one line from 768px up, and the phone pop-up menu is unchanged.
- **Ask for a quote:** now a link to the form (finding 5).
  - With JavaScript, it also picks Custom builds and puts the cursor in "What's wrong".
  - It does the jump itself with `preventDefault()`, then `scrollIntoView()` and `focus({ preventScroll: true })`, because the browser's own jump to `#request` would take focus away. Back still returns to where the customer was.
  - The link carries `data-service`, so other cards could reuse it.
- **SMS button:** shown only where `matchMedia("(pointer: coarse)")` matches, meaning a finger on a touch screen, where a texting app exists (finding 3).
  - It uses the same trimmed check as the form.
  - It sends the full summary, with its own reference number.
  - The plain "Text us" link under the form still works everywhere.

### 3.6 It still works without JavaScript

With JavaScript switched off, `required` stops an empty form, and the form posts straight to Web3Forms, which shows its own confirmation page. The spinner, panels, SMS button, returning-customer banner and reference number are extras that JavaScript adds on top. This is **progressive enhancement**: the basic job, a request reaching Kwame, never depends on the script.

### 3.7 Layout and design decisions

- **We used the approved design's look,** but kept a working form: its action, hidden fields, field names and IDs. The design's HTML was a picture of the form, not a working one.
- **The section became one component:**
  - a shared heading, with "One tap on WhatsApp" and "Send a repair request" as subheadings;
  - 35:65 columns on laptops, the form full width on tablets, and quick buttons two per row on phones.

  It uses its own layout class, so the shared `.split` used by other sections is untouched.

- **Paired fields line up through CSS subgrid** (the label, hint, box and error rows are shared). A field with no hint has its label moved down with `:has()`, so there are no empty gaps.
- **Chrome ignores padding for the dropdown's own arrow,** so only the arrow is redrawn. The dropdown stays native, and in Windows high-contrast mode the browser's own arrow comes back (`forced-colors`).

## 4. Calvin's improvement: remember returning customers

**The gap:** bikes need regular tune-ups, so the same people come back. Typing their name and phone again every time is a small barrier to repeat business.

**What it does:** after a **confirmed** send, the customer's name and phone are saved in `localStorage` on their own device. Next time, if both boxes are empty, they're filled in, with a banner: "Welcome back, Ama! We've filled in your contact details for you. Not you? Clear my details."

**How it stays safe and private:**

- Only the name and phone are saved, never the problem, service, day or reference. In the browser, the stored value was only `{"name":"Ama","phone":"..."}`.
- A failed send saves nothing.
- It never overwrites what someone has typed.
- The name is shown with `textContent`, never `innerHTML`, so a saved name can never run as code.
- Every storage read and write is wrapped in `try` / `catch`, so private browsing or blocked storage just means nothing is remembered. The form still works.
- "Clear my details" deletes the saved entry for good.

**Shared phones:** the data stays on the device, not with Kwame or Wheelhouse. On a shared phone, the next person could see the previous name and number, which is why "Not you? Clear my details" sits right at the top of the form.

**Why it belongs permanently:** it costs nothing to run, it doesn't change the form for new customers, and it makes the second request faster than the first.

## 5. Emmanuel's improvement: a reference number on every request

**What the customer sees:** the confirmation starts with **Reference: WH-051226-1656**, under the line "Mention your reference when you bring your bike in."

**What Kwame gets:** the same code as the first field of the email, and in the subject: "New repair request WH-051226-1656 from Ama". The WhatsApp fallback and SMS messages carry a reference too.

**The gap:** Kwame's complaint is about customers who turn up saying "I sent a request online" with nothing to connect them to it. Without a reference, he scrolls through the shop's Outlook inbox guessing by name. With one, he searches for the code and has the bike, the problem and the drop-off day in seconds, while the customer is standing in front of him. It also gives the customer proof that they really made contact, which is the trust the brief says the old site lost.

**Why it belongs permanently:** it costs nothing to run (no database or account; the code is made in the browser), it adds no work for Kwame, and it gets more useful as requests grow.

**How it works:**

- **`makeReference()`** builds `WH-` + day, month and year + `-` + hours and minutes, from the UTC time. Ghana is on UTC all year, so there's no clock-change problem. `padStart(2, "0")` keeps every code the same length, and the date is day-first, as in Ghana. The year means a code never repeats the following December, so a search finds one request, not two.
- **One reference per attempt:** `sendRequest()` makes a new code after the checks have passed, so a form with errors never uses one up.
- **One shared variable:** the current attempt's code lives in `let reference`, shared by the email, the confirmation and the WhatsApp link. The WhatsApp link is rebuilt by an `input` listener that takes no arguments, so it reads the code from there. Only `sendRequest()` and the SMS button change it.
- **First in the email:** `{ reference, ...Object.fromEntries(new FormData(requestForm)) }` puts it first, so it's the first thing Kwame reads.
- **WhatsApp fallback:** it carries the same code as the attempt that failed, even after the customer corrects a detail.
- **SMS button:** it makes its own code, because a text is a request in its own right, and the customer keeps it in their sent messages.
- **The five one-tap WhatsApp links don't have one,** because they're fixed text.

**Trade-offs:**

- **Minutes, not seconds:** a short code is easier to read out at the counter. Two requests in the same minute would share a code, but they'd have different names next to them.
- **The code comes from the customer's phone clock.** A wrong clock gives an odd-looking code, but it still matches the email exactly, and the email's own time is the reliable one.
- **A timeout doesn't prove the request failed.** If Web3Forms received it but answered after 15 seconds, the customer may try again, and Kwame gets two emails with different codes. Rare, but possible on bad connections.

## 6. How we tested it

We ran the full checklist on Windows in Chrome and in Firefox. For most rows, a stand-in server answered success, failure, slow, offline or never, so the 250-a-month limit wasn't used up. Real sends were tested by hand.

| #   | Test                                               | Result                                                                                                                                                                           |
| --- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Empty send                                         | Errors under every required field, focus on Name, nothing sent                                                                                                                   |
| 2   | Spaces only                                        | Same as 1                                                                                                                                                                        |
| 3   | Bad phone (`12345`)                                | Phone error; it clears while typing a valid number                                                                                                                               |
| 4   | Bad day                                            | Past days greyed out; Sunday gives the closed message; a half-typed date gives "Finish the date, or clear it"                                                                    |
| 5   | Real send                                          | "Sending…", then the confirmation with the reference; the email arrived with every field                                                                                         |
| 6   | Double tap on Slow 3G                              | One request only                                                                                                                                                                 |
| 7   | No internet (DevTools Offline)                     | Failure panel, details kept, WhatsApp link with all details                                                                                                                      |
| 8   | Wrong key (changed in DevTools, never in the file) | Failure panel, no false "Sent"; the WhatsApp message carries the attempt's reference and stays in step with edits                                                                |
| 9   | Very slow, and no answer at all                    | "Sending…" shows while waiting; with no answer, it gives up after 15 seconds                                                                                                     |
| 10  | Keyboard only                                      | Everything reachable, focus visible, focus jumps to the first error and to each message; the reply options are one Tab stop with arrow keys                                      |
| 11  | Screen reader (Narrator on Windows, VoiceOver)     | Labels, errors, the failure message (read once) and "Request sent successfully!" read out                                                                                        |
| 12  | JavaScript off                                     | Browser `required` checks, then the form posted to Web3Forms and the email arrived                                                                                               |
| 13  | Phone vs laptop                                    | SMS button only with touch; its text has its own reference; spaces only is refused                                                                                               |
| 14  | Ways in                                            | Contact and Ask for a quote reach the form; the quote link picks Custom builds; all five menu links on one line at 768, 900, 1024 and 1440px                                     |
| 15  | Returning customers                                | Filled in after a confirmed send; Clear forgets for good; a failed send saves nothing; storage holds only name and phone                                                         |
| 16  | Reference number                                   | The same code in the confirmation, the email's subject and first field, and the WhatsApp fallback. [Fill in after one real send: searching Outlook for the code finds the email] |
| 17  | Older browsers                                     | With `AbortSignal.timeout` removed, as on an older iPhone, the request still goes through                                                                                        |
| 18  | Quality checks                                     | `format:check`, `lint` and `build` pass locally, and the `quality` check runs on every pull request                                                                              |

The "after" screenshots (`docs/ee04/evidence/after-01` to `after-07`) pair with the "before" ones. They were taken with a scripted browser using the example number 024 400 0001, and the sent and failed shots use simulated Web3Forms replies.

ESLint also caught a real mistake before it was committed: `no-useless-assignment` flagged a line that set `sent = false` when it was already false.

## 7. Reflection

- **An outside company sees the details.** Every request passes through Web3Forms on its way to Kwame. The free plan allows 250 submissions a month. If Wheelhouse grows, that limit and the dependency matter, and there's no warning before the limit is reached.
- **The access key is public on purpose.** It only says which inbox to send to and can't read it, so it's safe in the code on GitHub.
- **The checks run in the browser.** They help honest customers, but someone could bypass them and post straight to Web3Forms. Server-side checks would need a server, which this static site doesn't have.
- **Tablets.** A tablet held upright has a touch screen, so it shows the SMS button, though many tablets can't send texts. From 64rem, wide enough for a tablet held sideways, the CSS hides it.
- **The date format** (`mm/dd/yyyy` on some laptops) comes from the device's language settings, not the website. A Ghanaian phone usually shows `dd/mm/yyyy`.
- **The dropdown arrow** is the one place we replaced part of a native control. The dropdown itself stays native, and the browser's arrow comes back in high-contrast mode.
- **Tooling:** `npm ci` reports one critical vulnerability in the development tools. It doesn't affect what customers download, and fixing it would change the lockfile, so it belongs in its own pull request.
- **Next step: an SMS confirmation.** A text to the customer with their reference would reach them even if they close the page. It isn't safe to build on this site as it stands: SMS gateways charge per message and use a secret API key, and anything in the page's JavaScript is public. It needs a small server-side function to hold the key, a limit on texts per number (or anyone could flood a stranger's phone), and an approved sender name.
