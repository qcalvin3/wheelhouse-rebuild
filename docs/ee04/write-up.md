# EE04 write-up: making Wheelhouse's request form reach Kwame

Emmanuel · branch `feature/request-form-emmanuel` · December 2026

## 1. What I found on the site

The site showed everything but sent nothing. Every way of contacting Kwame (the "Send on WhatsApp" form, the five quick links, the SMS button) only opened another app with a message ready. If the customer didn't press send there, had no data, or was on a laptop without WhatsApp, nothing reached Kwame, and the page couldn't know. That is exactly Kwame's complaint: customers turn up having "tried to get a quote online" and heard nothing.

I walked through the page and tested the build in a browser. These are the eight problems I found:

| #   | What was wrong                                    | What a customer experienced                                               |
| --- | ------------------------------------------------- | ------------------------------------------------------------------------- |
| 1   | Nothing was ever sent from the page               | If they closed WhatsApp or had no data, Kwame never heard from them       |
| 2   | A message of only spaces passed `required`        | WhatsApp opened with an empty message (`?text=+++++`)                     |
| 3   | The SMS button showed on laptops                  | Clicking it did nothing, and the page said nothing                        |
| 4   | No feedback anywhere: no status or error area     | They couldn't tell whether anything had happened                          |
| 5   | "Ask for a quote" (Custom builds) was plain text  | It looked like an action but went nowhere                                 |
| 6   | Nothing led to the message section                | No menu link and no other link pointed there                              |
| 7   | Kwame got no name, phone, service or drop-off day | His first reply had to be a question instead of an answer                 |
| 8   | Nothing said when Kwame replies                   | Someone sending at night could think they'd been ignored and go elsewhere |

## 2. What I chose to address, and why

**The main fix: a request form that actually sends.** Number 1 is the root problem, so the core of my work is a form that sends the request from the page itself and can tell the customer the truth: "Sent" only when it really went, and an honest failure (with their details kept) when it didn't. Every other finding either stops a customer reaching that form or makes what arrives less useful.

GitHub Pages only serves files and can't send email, so the form posts to **Web3Forms**, a free service that emails each request to an inbox and replies to the page saying whether it worked. Its access key is public by design: it only routes messages to one inbox and can't sign in to anything. I kept WhatsApp as a fallback rather than the main route, because the site can't confirm a WhatsApp message was sent, but it can confirm Web3Forms received the request.

**My extra: a reference number on every request** (section 4).

**What I left alone:** the five one-tap WhatsApp links. They're quick for customers who prefer WhatsApp, and the request form now covers everyone else.

## 3. What the behaviour does under the surface

All the form code is in `js/request-form.js`, imported from `js/script.js`, so the menu code and the form code stay separate.

### 3.1 The form works with or without JavaScript

The form's `action` is Web3Forms with `method="POST"`, every required field has `required`, and the hidden fields (`access_key`, `subject`, `from_name`) are in the HTML. If the script fails to load, the browser checks the required fields itself and posts the request anyway. When the script does load, it sets `form.noValidate = true` and takes over with better messages. This is **progressive enhancement**: the basic version always works, and JavaScript makes it better.

A hidden `botcheck` checkbox is a **spam trap**: people never see it, robots tick every box, and Web3Forms drops those requests, so Kwame gets fewer junk emails.

### 3.2 Checking before sending

- **The submit event and `preventDefault()`:** pressing Send (or Enter) runs my code instead of posting straight away, so nothing goes out until it's been checked.
- **`trim()`:** spaces at both ends are removed before checking, so a box of spaces counts as empty. Kwame can no longer get a blank message (finding 2).
- **The phone pattern** `/^(0|\+?233)\d{9}$/`, after removing spaces and dashes: customers can type "024 400 0001" or "+233 24 400 0001". The phone number is how Kwame replies, so a typo here would lose the customer.
- **The drop-off day:**
  - `min` is set to today, so past days are greyed out in the picker.
  - The check still refuses past days, because `novalidate` turns off the browser's own `min` check and Firefox lets you type a past date.
  - Sundays are refused, because the shop is closed.
  - `validity.badInput` catches a half-typed date, which the box reports as `""`. Without it, a customer who typed only "15" would think they'd given a day, and Kwame wouldn't get one.
  - Dates use UTC (`toISOString()`, `getUTCDay()`). Ghana is on UTC all year, so the rules give the right day even on a phone set to another time zone. `getDay()` could let a Sunday through for a customer abroad.
- **Showing errors:**
  - Each error is written under its field with `textContent`.
  - The field gets `aria-invalid="true"`, which makes screen readers say "invalid" and also draws the red border in CSS.
  - `aria-describedby` links the field to its error line (error first, then hint), so a screen reader reads the problem when the field gets focus.
  - Errors use "!" and bold text as well as red, so they don't rely on colour alone (WCAG 1.4.1). `#a4161a` on white is 7.75:1.
- **All checks run at once,** then **focus moves to the first wrong field.** The customer sees every mistake together and knows where to start, and a screen reader announces that field and its error.
- **Errors clear as they're fixed:** once a field shows an error, it's re-checked on every `input` event. The red message disappears as soon as it's right, but nobody is told off while typing for the first time.

### 3.3 Sending

- **`fetch` with `async` / `await`** sends the request in the background without leaving the page.
- **"Sent" only when both are true:** `response.ok` and Web3Forms' reply says `success: true`. `fetch` only fails by itself when there's no answer at all. A wrong key still gets an answer, so checking both is what stops the page saying "Sent" when nothing went.
- **`try` / `catch` / `finally`:** no internet, the timeout and a broken reply all land in `catch` and count as failed, instead of an uncaught error. `finally` always clears the timer.
- **A 15-second timeout with `AbortController` and `setTimeout`:** on slow 3G, the customer gets an answer instead of waiting forever. Our plan suggested `AbortSignal.timeout(15000)`, but that only exists from iOS 16 / Safari 16. On an older iPhone it would throw inside `try`, and every single send would fail. `AbortController` works on every browser that has `fetch`.
- **The button is disabled and says "Sending…" while waiting.** On a slow connection, extra taps (and Enter) can't send Kwame two or three copies, and the customer can see something is happening.

### 3.4 Telling the customer what happened

- **Sent:** a green panel in `#form-status`, which has `role="status"`. It says "Sent. Your reference is WH-…", that Kwame will reply on the channel they chose, and the opening hours (finding 8). A status message is read out politely, when the screen reader is free, because it's good news and the customer has nothing to do. Then the form is cleared, so it can't be sent twice by accident.
- **Didn't send:** a panel in `#form-alert`, which has `role="alert"`, so it's read out straight away, because the customer needs to act. The form is **not** cleared: everything they typed stays, so trying again is one tap. This is the centre of Kwame's brief: "If they fill something in and it just disappears, I have lost a customer."
- **"Send on WhatsApp instead":** a real link holding the whole request (reference, name, phone, service, problem, drop-off day, reply method).
  - `encodeURIComponent` keeps characters like `&`, `?`, `%` and `#` from breaking the link.
  - The link is rebuilt when tapped, so corrections made after the failure are included.
  - On phones, WhatsApp also holds a message until the connection comes back, which makes it a good fallback when weak mobile data was the problem.
- **Panels are built with `createElement` and `textContent`, never `innerHTML`,** so nothing a customer types can ever become HTML on the page. Both panels use one `makePanel()` helper, so they can't drift apart.
- Both message areas are on the page from the start, because screen readers only reliably notice changes in areas that already exist.

### 3.5 The ways in

- **Menu:** a new **Contact** link to the form (finding 6). Our plan said "Message Kwame", but at tablet width (768px), five links didn't fit: every link wrapped onto two lines, and narrow tablets scrolled sideways. Even a shorter label wasn't enough on its own, so on tablets and up I also set `white-space: nowrap` and reduced the links' side padding from 16px to 8px. I tested at 360, 768, 1024 and 1440px. On phones, the existing menu code already closes the pop-up when a link is tapped.
- **"Ask for a quote"** is now a link to `#request` with `data-service="custom"` (finding 5).
  - With JavaScript, it picks Custom builds, scrolls to the form's heading, and puts the cursor in **Name**.
  - It uses **event delegation:** one listener on the document catches clicks on any `a[data-service]`, so quote links on other cards would need only HTML.
  - It calls `preventDefault()` because the browser's own jump to `#request` takes focus away after the handler runs. I put the cursor in Name rather than "What's wrong" (as the plan said), so keyboard and screen-reader users don't skip the two fields above without knowing.
- **SMS button:** shown only when `matchMedia("(pointer: coarse)")` is true, meaning the main pointer is a finger, so phones and tablets (finding 3).
  - It checks what the device can do, not how wide the screen is.
  - It uses the same `checkMessage()` as Send, so spaces-only is refused there too.
  - Without JavaScript, it stays hidden, and the plain "Text us" link covers that case.

## 4. My extra: a reference number on every request

**What the customer sees:** "Sent. Your reference is WH-0512-0823. Mention it when you bring your bike in."

**What Kwame gets:** the same code as the first field of the email, and in the subject: "New repair request WH-0512-0823 from Ama". The WhatsApp fallback message carries it too.

**The gap it fills:** Kwame's complaint is about customers who turn up saying "I sent a request online" with nothing to connect them to it. Without a reference, Kwame scrolls through his inbox guessing by name. With one, he types the code into Gmail search and has the bike, the problem and the drop-off day in seconds, while the customer is standing in front of him. It also gives the customer something they didn't have before: proof that they really made contact. That is the trust the brief says the old site lost.

**Why it belongs on the site permanently:** it costs nothing to run (no database or account; the code is made in the browser), it adds no work for Kwame, and it gets more useful as requests grow. Every repair shop that takes bookings needs a way to match a walk-in to a request.

**How it works:**

- `makeReference()` builds `WH-` + day + month + `-` + hours + minutes from the UTC time, which is Ghana time all year.
- `padStart(2, "0")` keeps every code the same shape, and day comes before month, as dates are written in Ghana.
- The code is made **after** the checks pass (a form with errors doesn't use one up), **once per attempt**, and passed as a parameter to the email, the WhatsApp message and the "Sent" panel. All three always match, and nothing is shared between attempts.

**Trade-offs I chose:**

- **Minutes, not seconds.** A short code is easier to read out at the counter. Two requests in the same minute would share a code, but they'd have different names next to them.
- **The code comes from the customer's phone clock.** A wrong clock gives an odd-looking code, but it still matches the email exactly, and the email's own timestamp is the reliable time.
- **A new attempt gets a new code.** That's correct for a failed attempt, which never reached Kwame.

## 5. How I tested it

I ran our 16-point checklist on this branch in Firefox. For most rows I used a stand-in server in place of Web3Forms that answered success, failure, slow, offline or never, so the 250-a-month limit wasn't used up. Real sends were checked separately in the shared inbox.

| #   | Test                 | Result                                                                                                                                                                    |
| --- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Empty send           | Errors under Name, Phone, Service and What's wrong; cursor on Name; no request sent                                                                                       |
| 2   | Spaces only          | Name and What's wrong both refused                                                                                                                                        |
| 3   | Phone numbers        | `12345`, `024 400 000a` and a 10-digit number refused; `024 400 0001`, `024-400-0001`, `+233 24 400 0001`, `233244000001` accepted                                        |
| 4   | Drop-off day         | Yesterday: "Pick today or a later day"; Sunday 6 Dec: closed message; Monday 7 Dec accepted; half-typed: "Enter the full date…"                                           |
| 5   | Real send            | "Sending…", then "Sent" with the reference and reply method; email arrived with every field; subject and first field carry the same reference; form cleared               |
| 6   | Double tap           | With the reply held back: button disabled and "Sending…"; extra clicks and Enter sent nothing more; exactly one request                                                   |
| 7   | No internet          | Failure panel, details kept; trying again still shows one panel                                                                                                           |
| 8   | Wrong key            | Failure panel; the WhatsApp link holds every detail, `& ? % #` intact; a name corrected after the failure is in the link                                                  |
| 9   | Server never answers | Failure panel after 15.4 seconds; button usable again                                                                                                                     |
| 10  | Keyboard only        | Tab order Name → Phone → Service → What's wrong → date → reply → Send; 3px focus ring; cursor jumps to the first error                                                    |
| 11  | Screen reader        | NVDA                                                                                                                                                                      |
| 12  | JavaScript off       | The browser blocks an empty send; a filled form posts to Web3Forms                                                                                                        |
| 13  | Phone vs laptop      | SMS button on phone only; spaces-only refused with the same error                                                                                                         |
| 14  | Ways in              | Contact (phone menu) closes the menu and shows the form; "Ask for a quote" picks Custom builds, cursor in Name, on phone and laptop; header on one line at 768 and 1024px |
| 15  | Extra                | Reference in "Sent" matches the email subject and first field and the WhatsApp message; searchable in Gmail                                                               |
| 16  | Quality checks       | `npm run format:check`, `npm run lint`, `npm run build` all pass                                                                                                          |

I also removed `AbortSignal.timeout` from the browser before the page loaded, to act like an older iPhone. The request still went through.

## 6. Where I differed from our plan

| Plan said                                     | I did                                            | Why                                                                                         |
| --------------------------------------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `AbortSignal.timeout(15000)`                  | `AbortController` + `setTimeout`                 | Every send would fail before iOS 16 / Safari 16                                             |
| Menu link "Message Kwame"                     | "Contact", plus tighter link spacing on tablets  | Five links didn't fit at 768px; the label alone wasn't enough                               |
| "Ask for a quote" puts cursor in What's wrong | Cursor in Name                                   | Keyboard and screen-reader users shouldn't skip Name and Phone without knowing              |
| An error line under every field               | None under the reply radios                      | WhatsApp is ticked by default and a radio can't be unticked, so that error could never show |
| Reply-time text in the "Sent" message         | Also a line above the form                       | Tells someone at 9pm before they send, not only after                                       |
| Service values like `tyre` in the email       | The option's words ("Tyre and tube replacement") | So Kwame's email reads like the website                                                     |

## 7. Reflection: limits, and what I'd do differently

- **An outside company sees the customer's name and phone** on the way to Kwame's inbox. For a small shop, that's an acceptable trade for not running a server, but it should be said, and Kwame should know.
- **250 free submissions a month** is plenty for one workshop now, but there's no warning when it runs out. Once over the limit, every send would show the failure panel. The WhatsApp fallback means requests still get through, but I'd want Kwame to get an email near the limit.
- **All checks run in the browser.** Someone could post straight to Web3Forms and skip them. That's fine for a contact form, but it isn't real security.
- **Without JavaScript, past dates and Sundays get through,** because the earliest allowed date can't be fixed in the HTML (it would be stale the next day).
- **A timeout doesn't prove the request failed.** If Web3Forms received it but answered after 15 seconds, the customer sees "didn't send", may try again, and Kwame gets two emails with different references. Rare, but possible on bad connections.
- **A disabled button loses keyboard focus while sending.** Firefox keeps the place for the next Tab, and the status and alert messages tell screen-reader users what happened. Still, keeping focus would be better.
- **My branch started from `main`, not `develop`.** The files were identical, but it added two merge commits that weren't mine. Before opening this PR, I moved my commits onto `1f40366`, the `develop` commit Calvin's branch also started from. Next time I'll check `git log` before the first push.
- **We didn't keep the brief's review order.** Calvin's PR was merged into `develop` before mine was opened, so his was merged before both reviews existed. It was reviewed and approved, but the brief asks for both reviews before either merge. Next time, neither of us merges until both reviews are posted.
- **Two of us built the same form, and only one form can be on the site.** Calvin's is now in `develop`, so when I bring `develop` into my branch, the form there will be his, and I'll carry my reference number onto it. The review of my PR is the record of my own implementation.

## 8. My review of Calvin's PR (#8)

I reviewed PR #8 by pulling the branch and running the same checklist with the stand-in server. I raised one blocking issue and eight optional ones.

- **Blocking:** `AbortSignal.timeout` made every send fail on older iPhones and browsers. Zero requests reached Web3Forms when I simulated an older browser. I marked it blocking because, for those customers, the form could never do what the PR is for, and the WhatsApp fallback depends on the data they often don't have.
- **Optional:** focus after "Ask for a quote", a half-typed date, a stale WhatsApp link, a possible double announcement, tablet menu wrapping, option-wording coupling, the "Welcome back" name, and file size. I marked each optional because none loses a message, shows false information or shuts anyone out. Each costs extra effort, polish or future maintenance.

Calvin fixed the blocking issue and four optional ones. I verified each in the browser before approving. The rest went to a follow-up issue.

## 9. Commits

| Commit                                                           | What it does                                                   |
| ---------------------------------------------------------------- | -------------------------------------------------------------- |
| feat(form): add request form fields                              | Six labelled fields, hidden Web3Forms fields, message areas    |
| feat(form): check fields before sending                          | Trimming, phone and date rules, errors, focus, clearing        |
| feat(form): send requests through web3forms                      | `fetch`, confirmed success only, 15-second timeout, "Sending…" |
| feat(form): show sent and failed messages with whatsapp fallback | Status and alert panels, details kept, WhatsApp link           |
| feat(nav): add contact link to the request form                  | Menu link and tablet spacing                                   |
| feat(services): link ask for a quote to the request form         | Quote link picks Custom builds                                 |
| fix(sms): show the sms button on touch phones only               | Touch-only SMS, same message check                             |
| feat(form): add a reference number to each request               | My extra                                                       |
| fix(form): update access key for request form                    | The shared Web3Forms key                                       |
| docs(ee04): add write-up                                         | This write-up                                                  |
