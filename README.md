# Wheelhouse Bike Repair: page rebuild

A rebuilt one-page website for Wheelhouse Bike Repair, Kwame's bike repair workshop in Adum, Kumasi. It's built mobile-first in plain HTML, CSS and TypeScript, and checked against WCAG 2.2 level AA.

> **Not ready for real customers yet.** The photos are placeholders: their licences aren't confirmed, and the hero is AI-generated. The phone numbers and email are the brief's placeholders too. All of these need replacing with Kwame's own before the site is used for his business. No prices are confirmed yet either, so every priced card says "Ask Kwame for today's price" until he confirms them in `src/data/services.ts`. The live site is a demo of this work, not Kwame's real site.

**Live site:** https://qcalvin3.github.io/wheelhouse-rebuild/

**How to run it:** open the live site, or run it locally (below).

## Run it locally

You need [Node.js](https://nodejs.org/) 22 or newer.

```
git clone https://github.com/qcalvin3/wheelhouse-rebuild.git
cd wheelhouse-rebuild
npm install    # installs the tools and switches on the pre-commit hook
npm run dev    # starts a local server; open the address it prints
```

> **Don't open `index.html` by double-clicking it.** The script is loaded as a module, and browsers block modules from `file://`, so nothing the script draws appears: no services, prices, repairs or opening hours, and the menu and the form's checks won't work either. Use `npm run dev`, or `npm run preview` after a build.

| Command                | What it does                                                           |
| ---------------------- | ---------------------------------------------------------------------- |
| `npm run build`        | Builds the final site into `dist/`                                     |
| `npm run preview`      | Serves the built site so you can check it before release               |
| `npm run typecheck`    | Checks the TypeScript types without building (`build` runs this first) |
| `npm test`             | Runs the unit tests (Jest) in random order                             |
| `npm run lint`         | Checks the code for likely bugs (ESLint with typescript-eslint)        |
| `npm run format`       | Formats every file to the shared style (Prettier)                      |
| `npm run format:check` | Reports formatting problems without changing anything (CI runs this)   |

Every commit runs ESLint and Prettier on the files you staged. Every pull request into `develop` or `main` runs the same checks plus the tests, a build and a check of the service data on GitHub Actions. Both branches are protected: changes need a pull request, one approval and a passing check.

## Lab write-ups

| Lab      | What it covers                                                            | Documents                                                                                                |
| -------- | ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **EE01** | Diagnosing the original site and rebuilding it                            | [Write-up](docs/ee01/write-up.md) · [Diagnosis](docs/ee01/diagnosis.md) · [Audit](docs/ee01/audit.md)    |
| **EE02** | Accessibility: auditing my pair's site, then fixing mine from their audit | [Write-up](docs/ee02/write-up.md) · [My audit of Emmanuel&#39;s site](docs/ee02/audit-of-emma-ephrim.md) |
| **EE03** | Working together: shared repo, tooling, CI and branch protection          | [Setup explanation](docs/ee03/setup.md)                                                                  |
| **EE04** | Applied JavaScript: a request form that actually reaches Kwame            | [Write-up](docs/ee04/write-up.md) · [Before and after screenshots](docs/ee04/evidence/)                  |
| **EE05** | TypeScript: Kwame's services as typed data that drives the page           | [Write-up](docs/ee05/write-up.md)                                                                        |

## What's in the repo

```
index.html          the page
css/styles.css      all styles; colours, spacing and sizes are variables at the top
src/                the page's TypeScript; script.ts loads one file per part (menu, cards, form…)
src/data/           the services, prices, opening hours and stock, and the types they follow
scripts/            the data check CI runs, and the weekly price reminder
images/             compressed WebP photos
docs/ee01/          EE01 write-up, diagnosis, audit and screenshots
docs/ee02/          EE02 write-up, audit of Emmanuel's site and screenshots
docs/ee03/          EE03 setup explanation: tooling, conventions and workflow improvements
docs/ee04/          EE04 write-up, and before and after screenshots
docs/ee05/          EE05 write-up: how the data is described, and why
package.json        scripts, tool versions and lint-staged (what the pre-commit hook checks)
vite.config.js      Vite settings (base: './' keeps built links relative)
tsconfig.json       TypeScript settings: strict checks for src/ and scripts/
eslint.config.js    ESLint rules
.prettierrc.json    Prettier style rules (.prettierignore lists what it skips)
.gitattributes      keeps LF line endings on every machine
.husky/pre-commit   runs lint-staged before every commit
.github/workflows/  CI (format, lint, tests, build, data check), Pages deploy and the price reminder
.github/pull_request_template.md   the checklist every pull request starts from
```

## Notes

- **Icons:** [Tabler Icons](https://tabler.io/icons) (MIT licence).
- **Original site, before the rebuild:** [commit e0c6f94](https://github.com/qcalvin3/wheelhouse-rebuild/tree/e0c6f94)
