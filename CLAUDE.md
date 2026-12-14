# Project conventions

E2E test automation (Playwright + TypeScript) for the Cypress Real World App, a payments demo app.
The app runs locally: frontend `http://localhost:3000`, API `http://localhost:3001`.
API tests are NOT part of this repo. Everything here is UI / end-to-end.

## Architecture

```
fixtures/index.ts      custom `test` with page objects + data fixtures (always import from here)
pages/                 one Page Object per page
pages/components/      reusable parts (side nav, onboarding dialog, bank account form)
tests/setup/           database reset + login once (saves the session to playwright/.auth)
tests/e2e/             E2E suites, one spec file per user journey (seed.spec.ts is for the agents)
utils/                 env config, API setup helpers, data generator, currency parser
specs/                 test plans in Markdown (one per area), written by the planner
```

## Rules for every test

**Imports and structure**
- Specs import `test` and `expect` from `../../fixtures`, never from `@playwright/test`.
- One spec file per user journey, with a `test.describe` named after the journey.
- Keep scenarios lean and grouped: one login per suite (the shared `storageState`). Never repeat login steps.
  Split into another suite only when a different configuration is needed.
- Visitor scenarios (sign up, sign in errors, access without session) use
  `test.use({ storageState: NO_SESSION })` from `utils/env.ts`.
- A long sequential journey is ONE test with `test.step`, not many dependent tests.
- Suites that change shared data (payments, requests) call `resetDatabase(request)` in `test.beforeEach`, so every test starts from the same data and no test depends on the order of the others.

**Locators**
- Locators live only in Page Objects and components. Specs never contain raw locators.
- Priority: `getByRole` > `getByLabel` > `getByPlaceholder` > `getByText` > `getByTestId`.
  The app uses the `data-test` attribute (already configured as the test id attribute).
- No CSS or XPath selectors.
- A new page means a new class in `pages/` plus a fixture in `fixtures/index.ts`.

**Actions and assertions**
- Page Objects expose locators and helpers that fill forms. Assertions stay in the spec.
- The action under test stays visible in the spec. Helpers are only for repeated setup.
- No fixed waits (`waitForTimeout`). Use auto-waiting and web-first assertions (`await expect(locator)...`).
  Use `waitForResponse` only when there is no visible UI signal.
- Never loosen or remove an assertion just to make a test pass. If an expectation looks wrong, stop and report it.
- Input validation rules and boundaries belong to the API repository, not to UI tests here. Document application defects in
  `docs/exploratory-notes.md`; do not hide them.
- Third-party requests (for example avatars) are blocked by the shared `context` fixture. Only test what we control.

**Data**
- Never hardcode seed data. Use the fixtures `users`, `currentUser`, `contact`, `registeredUser`.
- Generate unique data with `utils/data-generator.ts` (faker). Never reuse fixed usernames or descriptions.
- Use the API only for setup (`utils/api.ts`), never to replace the action under test.
- Read money values with `parseCurrencyToCents`; compare in cents.

**Naming**
- Everything in English: files, `describe` and test titles.
- Spec files: kebab-case, `*.spec.ts`. Test titles describe behavior ("signs up, completes onboarding and signs out").
- Name records and data by what they are ("payment with a note", "user without a bank account"), not by codes like F1 or Q1.
- Tag tests with the plan area and add an annotation that points to the scenario, so each test traces back to `specs/<area>.md`:
  `{ tag: '@transactions', annotation: { type: 'plan', description: 'specs/transactions.md 1.1' } }`.

## Environment facts

- Database is a shared JSON file: tests run serially (`workers: 1`). The shared login is only recommended by Playwright for tests that do not change server state, so tests that change the user's data reset the database first.
- `POST /testData/seed` resets the database. The app has no endpoint to delete users.
- Credentials come only from `.env` (`TEST_USERNAME`, `TEST_PASSWORD`, copied from `.env.example`). There are no credentials in the code; never add defaults or hardcode them.
- Desktop viewport only for now.

## Working with the agents

- Planner: explore one area at a time, assume the seed user is already logged in (sign out first for
  sign up / sign in areas). Prioritize scenarios by risk. Save the plan to `specs/<area>.md`.
- Generator: follow the rules above. Prefer reusing existing Page Objects and fixtures over new raw code.
- Healer: fix locators and timing. Do not change what a test verifies. Report real application bugs instead of hiding them.
- Do not edit `playwright.config.ts`, install dependencies or run git commands without asking.
- Before finishing, run `npm run typecheck` and `npm run lint` and fix what they report.

## Commands

```bash
npm test            # setup + e2e
npm run test:e2e    # e2e project only
npm run test:uimode # Playwright UI Mode
npm run typecheck   # tsc --noEmit
npm run lint        # ESLint (no-floating-promises, Playwright rules)
npm run report      # open the last HTML report
```
