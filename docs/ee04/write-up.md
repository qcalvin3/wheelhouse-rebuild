# EE04 write-up: making the request form reach Kwame

Calvin Quashie and Emmanuel Ephrim

> "I want someone to be able to come to the page, find what they need, and actually make contact. If they fill something in and it just disappears, I have lost a customer." (Kwame)

## 1. What we found

The Wheelhouse site showed everything but sent nothing. Before changing anything, we walked through the live site, took "before" screenshots, and checked each control that misbehaved with four questions, in this order:

| Question                                | What it means                                                             | Where we looked             |
| --------------------------------------- | ------------------------------------------------------------------------- | --------------------------- |
| Is anything attached?                   | Is any code listening for the click at all?                               | The Event Listeners tab     |
| Is it attached and throwing?            | Does the code run and crash with an error?                                | The Console                 |
| Does it run, then get undone?           | Does the browser's own default action, like submitting a form, take over? | The address bar and Console |
| Does it run but change nothing visible? | Does the code finish, but the page stays the same?                        | A breakpoint and Scope      |

### Controls that did nothing, or the wrong thing

**Finding 1: nothing was ever sent from the page**

- **Symptom:** "I filled in the form, but Kwame says he never got my message."
- **Evidence:** the form was `action="https://wa.me/233244000001" method="get"`, the Event Listeners tab showed nothing on it, and the quick links were plain `wa.me` links.
- **Cause:** _Does it run, then get undone?_ Yes. The browser's default took over: it submitted the form and left for WhatsApp, so the page itself never sent anything.
- **Not the cause:** a broken send. There was no sending code to break: no listener and no `fetch`.

**Finding 2: a message of only spaces got through** ([before-01](evidence/before-01-spaces.png))

- **Symptom:** "WhatsApp opened with an empty message."
- **Evidence:** with five spaces in the box, `checkValidity()` in the Console returned `true`.
- **Cause:** none of the four, because the form did act. The browser's `required` check counts spaces as filled in.
- **Not the cause:** our own code. The form had no listener at all, so the browser's check was the only one.

**Finding 3: the SMS button did nothing on a laptop** ([before-02](evidence/before-02-sms-laptop.png))

- **Symptom:** "I clicked 'Send as a text' on my laptop. It asked me to pick an app, then nothing happened."
- **Evidence:** a breakpoint on `script.js` line 69 paused on the click, with `message` set to `"Back%20brake%20squeaks"`. The Console stayed empty.
- **Cause:** _Does it run but change nothing visible?_ Yes. The handler ran to the end and handed an `sms:` link to a laptop with no texting app.
- **Not the cause:** a missing listener. The Event Listeners tab showed a `click` listener on the button.

**Finding 4: no feedback anywhere** ([before-05](evidence/before-05-no-feedback.png))

- **Symptom:** "I sent my message and came back, and the page didn't say whether it worked."
- **Evidence:** the Console found no `role="status"`, `role="alert"` or `aria-live` area anywhere on the page.
- **Cause:** _Does it run, then get undone?_ Yes. The default submit left the page, and nothing recorded what happened.
- **Not the cause:** a message failing to show. There was no message area at all.

**Finding 5: "Ask for a quote" did nothing** ([before-03](evidence/before-03-quote.png))

- **Symptom:** "I clicked 'Ask for a quote' and nothing happened."
- **Evidence:** the element was `<p class="price">Ask for a quote</p>`, and the Event Listeners tab was empty.
- **Cause:** _Is anything attached?_ No. It was plain text, not a link, and no code listened for the click.
- **Not the cause:** a script error. The Console stayed empty on the click.

### Things that were missing

| #   | Gap                                | What the customer experienced                                                                                        | Evidence                                 |
| --- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- |
| 6   | Nothing led to the message section | The phone menu had no link to it                                                                                     | [before-04](evidence/before-04-menu.png) |
| 7   | One text box only                  | Kwame got no name, phone, service or day                                                                             | [before-06](evidence/before-06-form.png) |
| 8   | Nothing said when Kwame replies    | A message sent after 5:30pm or on a Sunday got no answer until the next working day, and nothing said to expect that | [before-06](evidence/before-06-form.png) |

We also clicked every other link and button once. Nothing else was broken.

## 2. What we built, and why

### 2.1 The form

Six fields: name, phone, service, what's wrong, drop-off day (optional) and how Kwame should reply ([after-06](evidence/after-06-form.png)). Every field has a visible `<label>`; `autocomplete="name"` and `"tel"` let a phone fill in the customer's details; the service options match the card names, so Kwame's email says "Brake overhaul", not a code; the reply options are radio buttons in a `<fieldset>` with a `<legend>`, so they're read as one question. **For the customer:** Kwame has everything he needs from the first message.

### 2.2 Checking before sending

- **`novalidate` and `preventDefault()`:** the script swaps the browser's pop-ups for our own messages and stops the browser sending on its own. Without JavaScript, `required` still stops an empty form.
- **Trimming:** every value is trimmed, so a box of spaces counts as empty (finding 2, [after-01](evidence/after-01-spaces.png)). Phones must be 0 plus 9 digits, or 233 / +233 plus 9 digits, ignoring spaces and dashes.
- **Drop-off day:** no past days (`min`), no Sundays, and a half-typed date is caught with `validity.badInput`, because the box reports it as empty.
- **Errors:** "!" plus words under the field (never colour alone), `aria-invalid="true"` and `aria-describedby` so screen readers say what's wrong, and focus moves to the first wrong field.
- **Bubbling:** an `input` event bubbles from the box being typed in up to the form, so one listener on the form, reading `event.target`, clears the error on whichever field was just fixed, instead of a listener on each field.

### 2.3 Sending through Web3Forms

GitHub Pages only serves files, so the site can't send email itself. Web3Forms receives the form, emails the shop's inbox, and replies saying whether that worked. The form's `action` points at it, and hidden fields hold the access key, the subject and a spam trap (`botcheck`).

- **`fetch` with `async` / `await`:** JavaScript runs on one thread, and `await` hands it back to the browser while the request travels, so the page never freezes.
- **"Sent" only when Web3Forms confirms it:** `response.ok && result.success === true`. `fetch` only fails when there's no connection; a server error still counts as an answer, so without this check a broken reply would show "Sent".
- **`try` / `catch`:** no internet makes `fetch` throw, and the `catch` turns that into the failure message.
- **15-second limit:** `AbortController` with a `setTimeout`, cleared in `finally`. We first used `AbortSignal.timeout()`, which doesn't exist before iOS 16 (section 4.2).
- **No double sends:** the button is disabled while sending, and an `isSending` flag ignores a second tap.

### 2.4 Telling the customer what happened

- **Sending:** a spinner and "Sending your request…".
- **Failed** ([after-05b](evidence/after-05b-failed.png)): "We couldn't send your request. Your details haven't been lost." Everything typed stays. **Try again** and **Send via WhatsApp instead** sit below; the WhatsApp link carries every detail through `encodeURIComponent` and is rebuilt as the form changes. The panel is in a `role="alert"` area, so it's read out once, and focus moves to Try again.
- **Sent** ([after-05](evidence/after-05-sent.png)): a confirmation with the reference number, service, reply method, drop-off day and opening hours. Focus moves to its heading. The form is cleared only after a confirmed send. The opening hours here and in the form fix finding 8.
- **Customer text never becomes code:** everything the customer typed goes in with `textContent`. The only `innerHTML` draws the fixed alert icon.
- Animations are CSS only, and switched off for `prefers-reduced-motion`.

### 2.5 Fixing the dead ends

- **Menu:** a Contact link leads to the form (finding 6, [after-04](evidence/after-04-menu.png)). From 768px up, the five links get `white-space: nowrap` and less padding so they fit on one line; zoomed in, the page switches to the phone menu, so nothing gets cut off.
- **Ask for a quote** ([after-03](evidence/after-03-quote.png)): now a link that picks Custom builds and focuses "What's wrong". It does the jump itself with `scrollIntoView()`, because the browser's own jump took focus away, and adds the history entry with `history.pushState`, so Back still works.
- **SMS button** ([after-02](evidence/after-02-sms-laptop.png)): shown only where `matchMedia("(pointer: coarse)")` matches (a touch screen), with the same trimmed check as the form.

### 2.6 Without JavaScript, and what we left alone

With JavaScript off, `required` still checks the form and it posts straight to Web3Forms, which shows its own confirmation page. Everything else is added on top (**progressive enhancement**), so a request reaching Kwame never depends on the script.

We left the five one-tap WhatsApp links as they were, because they already worked. We didn't build saving a half-typed form or an SMS confirmation (see the reflection).

## 3. The two improvements

### 3.1 Calvin: remember returning customers

**The gap:** the brief says Kwame takes bikes from customers "who arrange it ahead of time", and bikes need regular tune-ups. Typing their name and phone every time is a small barrier for the customers he most wants to keep.

**What it does:** after a **confirmed** send, the name and phone are saved in `localStorage` on the customer's own device. Next time, if both boxes are empty, they're filled in, with "Welcome back, Ama! … Not you? Clear my details" ([after-07](evidence/after-07-returning.png)).

**Safe and private:** only the name and phone are saved; a failed send saves nothing; it never overwrites what someone typed; the name goes in with `textContent`; every storage call is in `try` / `catch`, so blocked storage just means nothing is remembered; "Clear my details" deletes it for good. On a shared phone the next person could see the previous details, which is why that link sits at the top of the form.

**Why it stays:** it costs nothing, doesn't change the form for new customers, and makes the second request faster than the first.

### 3.2 Emmanuel: a reference number on every request

**The gap:** Kwame's complaint is customers who turn up saying "I sent a request online" with nothing to connect them to it. With a reference (WH-051226-1656), he searches his inbox and has the bike, the problem and the day in seconds, and the customer has proof they made contact.

**How it works:** `makeReference()` builds `WH-` + day, month, year + `-` + hours, minutes from UTC (Ghana is on UTC all year). It's made after the checks pass, so a form with errors never uses one up. It's first in the email and in the subject ("New repair request WH-051226-1656 from Ama"). The current code lives in `let reference`; the WhatsApp link reads it from there through a **closure** (a function remembers the variables around where it was written).

**Why it stays:** no database or account, no extra work for Kwame, and more useful as requests grow.

**Trade-offs:** minutes, not seconds, keep the code short to read out, but two sends in the same minute share a code. Different names usually tell them apart, except when the same customer sends twice within a minute (section 4.1); adding seconds would fix that. A timeout doesn't prove the request failed, so a retry on a bad connection can send Kwame two emails with different codes.

## 4. How we tested it

We ran the checklist on Windows in Chrome and Firefox; the screen-reader row used Narrator on Windows and VoiceOver on Apple. A stand-in server answered success, failure, slow, offline or never, so the 250-a-month limit wasn't used up, and real sends were tested by hand.

| Test                                          | Result                                                                                               |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| Empty, or spaces only                         | Errors under every required field, focus on Name, nothing sent                                       |
| Bad phone (`12345`), bad day                  | The right error; Sunday gives the closed message; a half-typed date asks to finish or clear          |
| Real send                                     | "Sending…", then the confirmation; the email arrived with every field                                |
| Offline, wrong key, no answer                 | Failure panel, details kept, WhatsApp link with all details; no answer gives up at 15s               |
| Double tap on Slow 3G                         | One request                                                                                          |
| Keyboard only                                 | Everything reachable, focus visible, focus jumps to each error and message                           |
| Screen reader                                 | Labels, errors, the failure message (once) and the confirmation read out                             |
| JavaScript off                                | `required` checks, then the form posted to Web3Forms and the email arrived                           |
| Phone vs laptop                               | SMS button only with touch                                                                           |
| Ways in                                       | Contact and Ask for a quote reach the form; menu on one line at 768, 900, 1024 and 1440px            |
| Returning customers, reference number         | As described in section 3                                                                            |
| Older iPhones (`AbortSignal.timeout` removed) | The request still goes through                                                                       |
| Quality checks, fresh clone                   | `format:check`, `lint` and `build` pass locally and from a fresh clone; `quality` passed on both PRs |

### 4.1 What we found when we tried to break it

After the last change we ran the course's list of ways careless use breaks working code, in Chrome and Firefox:

| Try this                                 | What happened                                                                                          | What we did          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------- |
| Try again three times after failures     | One request per tap, one failure panel, details kept                                                   | Nothing needed       |
| Send, "Send another request", send again | Clean form with name and phone refilled, one request each, but both got the same reference             | Noted in section 3.2 |
| Send twice fast, then Enter              | One request                                                                                            | Nothing needed       |
| Type quickly                             | The WhatsApp link only rebuilds while its button shows, and it's a short string, so no debounce needed | Nothing needed       |
| Reload halfway through                   | Everything typed is cleared; a returning customer gets name and phone back, but not the problem        | Left as a next step  |

Earlier, our own checks found that five menu links didn't fit at 768px (fixed in 2.5), and ESLint's `no-useless-assignment` caught a line that set `sent = false` when it already was.

### 4.2 What review changed

Emmanuel reviewed Calvin's pull request (#8) on 4 December and asked for five fixes, all made before it merged: `AbortController` instead of `AbortSignal.timeout()` for older iPhones; Ask for a quote doing its own jump so focus stays; the half-typed date check; rebuilding the WhatsApp message as the form changes; and focusing Try again instead of the alert panel, which screen readers had read twice.

## 5. Who built what

We each built the full form in our own branch: Calvin on `feature/request-form-calvin` (#8, with returning customers) and Emmanuel on `feature/request-form-emmanuel` (#10, with the reference number). The site can only have one form, so when the branches were combined we kept Calvin's form, and Emmanuel brought his reference number and the tablet menu fix across onto it. His own form stays in his pull request's history.

## 6. Reflection

- **Outside dependency:** every request passes through Web3Forms. The free plan allows 250 a month with no warning before the limit. The access key is public on purpose: it only names the inbox and can't read it.
- **Browser-only checks:** they help honest customers, but someone could post straight to Web3Forms. Server checks need a server, which this static site doesn't have.
- **Tablets:** an upright tablet has a touch screen, so it shows the SMS button though many can't send texts. From 64rem the CSS hides it.
- **A reload loses a half-filled form.** After Send nothing disappears, but a reload before Send clears what was typed. Saving a draft as the customer types, cleared after a confirmed send, would close that gap.
- **Tooling:** `npm ci` reports one critical vulnerability in the development tools, which customers never download. Fixing it changes the lockfile, so it belongs in its own pull request.
- **Next step, an SMS confirmation:** it would reach the customer even if they close the page, but SMS gateways use a secret key, and anything in the page is public. It needs a small server function, a limit per number, and an approved sender name.
- **How we worked:** we agreed a plan, each built the form independently with a different improvement, ran the same checklist on both branches, and reviewed each other's pull request, marking every comment blocking or optional.
- **What we'd do differently:**
  - **Decide early which form is the base.** Two full forms meant one had to be dropped when the branches were combined, and the reference number had to be rebuilt.
  - **Check browser support first.** `AbortSignal.timeout()` was only caught in review.
  - **Run the "break it" list before review,** not after.
