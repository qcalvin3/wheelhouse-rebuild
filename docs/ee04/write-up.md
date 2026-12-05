# EE04 write-up: making the request form reach Kwame

Calvin Quashie · branch `feature/request-form-calvin` · pair: Emmanuel Ephrim

> "I want someone to be able to come to the page, find what they need, and actually make contact. If they fill something in and it just disappears, I have lost a customer." (Kwame)

## 1. The problem

The Wheelhouse site showed everything but sent nothing. The message form, the quick links and the SMS button only opened WhatsApp or the texting app. If a customer closed WhatsApp, had no data, or used a laptop, Kwame never heard from them, and the page never said whether anything had happened.

## 2. What I found before changing anything

Before writing code I walked through the live site and took "before" screenshots (`docs/ee04/evidence/before-01` to `before-06`). Together with Emmanuel's walk-through, that gave eight findings:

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

I also clicked every other link and button once. Nothing else was broken.

## 3. What I built, and why

### 3.1 The request form

Six fields: name, phone, service, what's wrong, drop-off day (optional) and how Kwame should reply. Every field has a visible `<label>`, so tapping the label focuses the box and screen readers read it out. `autocomplete="name"` and `autocomplete="tel"` let a phone fill in the customer's own details. The service options use the same names as the service cards, and each option sends its visible text, so Kwame's email says "Brake overhaul", not a code. The reply options are native radio buttons in a `<fieldset>` with a `<legend>`, so they are read as one question.

**Customer experience:** Kwame gets everything he needs in the first message, instead of messaging back just to find out who it is and what they need.

### 3.2 Checking before sending

- When the script starts it sets `novalidate`, so my own messages replace the browser's pop-ups. If JavaScript doesn't run, `required` still stops an empty form.
- On submit, `preventDefault()` stops the browser sending on its own, then every value is **trimmed**, so a box of spaces counts as empty. That fixes finding 2.
- Phone numbers are checked against Ghana's formats (0 plus 9 digits, or 233 / +233 plus 9 digits) after removing spaces and dashes, so `024 400 0001` passes.
- The drop-off day can't be in the past (the date picker greys out past days through `min`) or a Sunday, when the shop is closed.
- Each error appears under its field as "!" plus words, so it never relies on colour alone. The field gets `aria-invalid="true"` and is linked to its error with `aria-describedby`, so screen readers say what is wrong. Focus moves to the first wrong field, and each error clears as soon as the field is fixed.

**Customer experience:** they see exactly what to fix, in plain words, next to the field.

### 3.3 Sending through Web3Forms

GitHub Pages only serves files, so the site cannot send email by itself. Web3Forms receives the form, emails it to the shop's inbox, and replies saying whether that worked. The form's `action` points to Web3Forms with `method="POST"`, and the hidden fields hold the access key, the subject and a spam trap (`botcheck`).

With JavaScript, the form sends with `fetch`, using `async` / `await` to wait for the answer:

- **"Sent" only when Web3Forms confirms it:** `response.ok && result.success === true`. Anything else counts as failed.
- **`try` / `catch`:** no internet makes `fetch` throw, and the catch turns that into the failure message instead of a broken page.
- **`AbortController` with a 15-second `setTimeout`:** if there's no answer in 15 seconds, it gives up and treats it as failed. I first used `AbortSignal.timeout(15000)`, but Emma found in review that it doesn't exist before iOS 16, so every send failed on older iPhones. `AbortController` works back to iOS 12 (fixed in `d8023f3`).
- **No double sends:** the button is disabled while sending, and an `isSending` flag ignores a second tap.
- The email subject includes the customer's name, so Kwame can scan his inbox.

**Customer experience:** they are never told "Sent" when nothing went.

### 3.4 Telling the customer what happened

- **Sending:** the button shows a small spinner and "Sending your request…", with a note to keep the page open.
- **Failed:** a white panel with a red border, an alert icon and "We couldn't send your request. Your details haven't been lost." Everything typed stays in the form. Below it, **Try again** and **Send via WhatsApp instead**, which opens WhatsApp with all the details already written (built with `encodeURIComponent` so spaces, `&` and new lines survive in the link). The panel is created fresh each time, so its short shake plays once per failure. It sits in a `role="alert"` area, and focus moves to it.
- **Sent:** the form is replaced by a confirmation: a green tick, "Request sent successfully!", a summary of the service, reply method and drop-off day, the opening hours, and **Send another request**. Focus moves to the heading so it is read out, and on phones the confirmation is scrolled into view. The form is cleared only after a confirmed send. This also fixes finding 8, because the opening hours are shown both in the form and in the confirmation.

Animations are CSS only (150 to 300ms, a shake of at most 3px) and are all switched off for people who set `prefers-reduced-motion`.

### 3.5 Fixing the dead ends

- **Menu:** "Message Kwame" now links to the section, on phones and laptops (finding 6).
- **Ask for a quote:** now a link to the form. With JavaScript it also picks Custom builds and puts the cursor in "What's wrong" (finding 5). The link carries `data-service`, so other cards could reuse it.
- **SMS button:** shown only where `matchMedia("(pointer: coarse)")` matches, meaning a finger on a touch screen, where a texting app exists. It uses the same trimmed check as the form and sends the full summary (finding 3). The plain "Text us" link under the form still works everywhere.

### 3.6 It still works without JavaScript

With JavaScript switched off, `required` stops an empty form and the form posts straight to Web3Forms, which shows its own confirmation page. The spinner, panels, SMS button and returning-customer banner are extras that JavaScript adds on top. This is **progressive enhancement**: the basic job, a request reaching Kwame, never depends on the script.

### 3.7 Layout and design decisions

- I used the approved design's look, but kept my working form: its action, hidden fields, field names and IDs. The design's HTML was a picture of the form, not a working one.
- The section became one component: a shared heading, "One tap on WhatsApp" and "Send a repair request" as subheadings, 35:65 columns on laptops, the form full width on tablets, and quick buttons two per row on phones. It uses its own layout class, so the shared `.split` used by other sections is untouched.
- Paired fields line up through **CSS subgrid** (label, hint, box and error rows are shared). A field with no hint has its label moved down with `:has()`, so there are no empty gaps.
- Chrome ignores padding for the dropdown's own arrow, so I redrew only the arrow. The dropdown stays native, and in Windows high-contrast mode the browser's own arrow comes back (`forced-colors`).

## 4. My extra: remember returning customers

**The gap:** bikes need regular tune-ups, so the same people come back. Typing name and phone again every time is a small barrier to repeat business.

**What it does:** after a **confirmed** send, the customer's name and phone are saved in `localStorage` on their own device. Next time, if both boxes are empty, they are filled in, with a banner: "Welcome back, Ama! We've filled in your contact details for you. Not you? Clear my details."

**How it stays safe and private:**

- Only the name and phone are saved, never the problem, service or day. I checked this in the browser: the stored value was only `{"name":"Ama","phone":"..."}`.
- A failed send saves nothing.
- It never overwrites what someone has typed.
- The name is shown with `textContent`, never `innerHTML`, so a saved name can never run as code.
- Every storage read and write is wrapped in `try` / `catch`, so private browsing or blocked storage just means nothing is remembered. The form still works.
- "Clear my details" deletes the saved entry for good.

**Shared phones:** the data stays on the device, not with Kwame or Wheelhouse. On a shared phone, the next person could see the previous name and number, which is why "Not you? Clear my details" sits right at the top of the form.

**Why it belongs permanently:** it costs nothing to run, it doesn't change the form for new customers, and it makes the second request faster than the first.

## 5. How I tested it

I ran the full checklist on my own branch, on Windows in Chrome:

| #   | Test                                               | Result                                                                                                                                      |
| --- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Empty send                                         | Errors under every required field, focus on Name, nothing sent                                                                              |
| 2   | Spaces only                                        | Same as 1                                                                                                                                   |
| 3   | Bad phone (`12345`)                                | Phone error; it clears while typing a valid number                                                                                          |
| 4   | Bad day                                            | Past days greyed out; Sunday gives the closed message                                                                                       |
| 5   | Real send                                          | "Sending…", then the confirmation; the email arrived with every field                                                                       |
| 6   | Double tap on Slow 3G                              | One request only                                                                                                                            |
| 7   | No internet (DevTools Offline)                     | Failure panel, details kept, WhatsApp link with all details                                                                                 |
| 8   | Wrong key (changed in DevTools, never in the file) | Failure panel, no false "Sent"                                                                                                              |
| 9   | Very slow                                          | "Sending…" shows while waiting                                                                                                              |
| 10  | Keyboard only                                      | Everything reachable, focus visible, focus jumps to the first error and to each message; the reply options are one Tab stop with arrow keys |
| 11  | Screen reader (Narrator on Windows)                | Labels, errors, the failure message and "Request sent successfully!" read out                                                               |
| 12  | JavaScript off                                     | Browser `required` checks, then the form posted to Web3Forms and the email arrived                                                          |
| 13  | Phone vs laptop                                    | SMS button only with touch (iPhone 12 Pro in DevTools)                                                                                      |
| 14  | Ways in                                            | Menu link and Ask for a quote reach the form; the quote link picks Custom builds                                                            |
| 15  | My extra                                           | Filled in after a confirmed send; Clear forgets for good; a failed send saves nothing                                                       |
| 16  | Quality checks                                     | `format:check`, `lint` and `build` pass locally; the `quality` check runs on the pull request                                               |

The "after" screenshots (`docs/ee04/evidence/after-01` to `after-07`) pair with the "before" ones. They were taken with a scripted browser using the example number 024 400 0001, and the sent and failed shots use simulated Web3Forms replies. The real sending was tested by hand, as in the table above.

ESLint also caught a real mistake before it was committed: `no-useless-assignment` flagged a line that set `sent = false` when it was already false.

## 6. Reflection

- **An outside company sees the details.** Every request passes through Web3Forms on its way to Kwame. The free plan allows 250 submissions a month, shared between our two forms while testing. If Wheelhouse grows, that limit and the dependency matter.
- **The access key is public on purpose.** It only says which inbox to send to and can't read it, so it is safe in the code on GitHub.
- **The checks run in the browser.** They help honest customers, but someone could bypass them and post straight to Web3Forms. Server-side checks would need a server, which this static site doesn't have.
- **Tablets.** A tablet held upright has a touch screen, so it shows the SMS button, though many tablets can't send texts. From 64rem, wide enough for a tablet held sideways, the CSS hides it.
- **The date format** (`mm/dd/yyyy` on my laptop) comes from the device's language settings, not the website. A Ghanaian phone usually shows `dd/mm/yyyy`.
- **The dropdown arrow** is the one place I replaced part of a native control. I kept the dropdown itself native and restored the browser's arrow for high-contrast mode.
- **Tooling:** `npm ci` reports one critical vulnerability in the development tools. I left it out of this branch because it doesn't affect what customers download, and fixing it would change the lockfile in a pull request about the form. It belongs in its own pull request.
- **History:** commit `2ef43a7` ("make the request form compact") also contains the approved design, because I committed them together. The other commits each do one thing.

## 7. Commits on this branch

| Commit                                                                      | What it does                                                     |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| `92a67ff` docs(ee04): add before screenshots                                | Evidence before any change                                       |
| `4c09284` feat(form): add request form fields                               | The six fields, labels, Web3Forms settings                       |
| `2ef43a7` feat(form): make the request form compact on wider screens        | Pairs side by side, radios in one line (and the approved design) |
| `3892be6` feat(request): lay out the Message Kwame section as one component | Shared heading, 35:65, form panel, subgrid                       |
| `65d0e99` feat(form): check fields before sending                           | Trimming, phone and day rules, errors, focus                     |
| `6091313` feat(form): send requests through Web3Forms                       | fetch, confirmed success only, timeout, fallback                 |
| `6f4a790` feat(form): redesign the sending, failed and sent states          | Spinner, failure panel, confirmation view                        |
| `cd86475` fix(sms): show the sms button on touch phones only                | Finding 3                                                        |
| `6ede4ab` feat(form): add ways into the request form                        | Menu link, Ask for a quote                                       |
| `2582f46` feat(form): remember returning customers                          | My extra                                                         |
| `4be25ed` style(form): show returning customers a welcome banner            | Banner design, no empty gaps                                     |
| `68ec4b5` refactor(form): remove unused message box styles                  | Tidy-up                                                          |
| `793cae6` docs(ee04): add after screenshots                                 | Evidence after the change                                        |
| `1250678` docs(ee04): restore the before-01 screenshot name                 | Fixed an accidental rename                                       |
| `935678e` docs(ee04): add write-up                                          | This write-up                                                    |
| `d8023f3` fix(form): use AbortController for the send timeout               | Review 1 (blocking): sends failed before iOS 16                  |
| `73b47e5` fix(form): keep focus in the message box after Ask for a quote    | Review 2: focus lost after the jump                              |
| `b828595` fix(form): flag a half-typed drop-off date                        | Review 3: `validity.badInput`                                    |
| `4ee3f26` fix(form): keep the WhatsApp message in step with the form        | Review 4: link rebuilt on every change                           |
| `a1cbfbd` fix(form): focus Try again instead of the failure panel           | Review 5: failure read out once                                  |
