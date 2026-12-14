# playwright-realworld-e2e

E2E test automation for the [Cypress Real World App](https://github.com/cypress-io/cypress-realworld-app) using **Playwright + TypeScript**.

> The application under test is a third-party open source project and is not part of this repository. This repo only contains the test code. API tests live in a separate repository.

## Highlights

- Login done **once** in a setup project and reused through `storageState` (no repeated login steps)
- **Page Objects** (and small components) with user-facing locators: roles, labels and placeholders first, `data-test` as the explicit fallback
- **Fixtures** for page objects and test data, so each test only declares what it needs
- Setup through the API (database reset, user creation) instead of repeating UI steps; the action under test always stays visible inside the test
- Unique test data per run with `@faker-js/faker`
- No fixed waits: Playwright auto-waiting and web-first assertions only
- One worker on purpose: the app keeps its data in a shared JSON file, so tests run serially and the ones that change data reset the database before each test
- Third-party requests (avatars) are blocked in the browser, so the tests only depend on what we control
- ESLint with `no-floating-promises` and the Playwright plugin, plus `tsc --noEmit`, to catch missing `await` early
- Native Playwright HTML report with traces kept on failure
- AI-assisted workflow with the **Playwright Test Agents** (planner, generator, healer), guided by the project conventions in `CLAUDE.md`

## How the suite is built

1. **Explore:** the planner agent explores one area of the app at a time and writes a Markdown test plan in `specs/`.
2. **Prioritize:** the plan is reviewed by hand and cut by risk. Only the scenarios worth automating are kept.
3. **Generate:** the generator agent turns the approved plan into tests and checks them against the running app.
4. **Adapt:** the generated code is refactored to this project's architecture (Page Objects, fixtures, lean suites with a single login).
5. **Heal:** failures are investigated with the healer agent, and every change is reviewed so that no assertion is weakened.

The rules the agents follow are written in [`CLAUDE.md`](CLAUDE.md).

## Project structure

```
fixtures/              Custom test (page objects + data fixtures)
pages/                 Page Objects, one per page
pages/components/      Reusable parts (side navigation, onboarding dialog, bank account form)
tests/setup/           Database reset + authentication (saves the session)
tests/e2e/             E2E suites, split by user journey (seed.spec.ts is the seed for the agents)
specs/                 Test plans in Markdown, one per area
utils/                 Config, API setup helpers, data generator
.claude/agents/        Playwright Test Agents definitions
CLAUDE.md              Project conventions used by the agents
```

## Prerequisites

- Node.js 20.19+ (or 22.13+, or 24+), required by the current faker version
- The Cypress Real World App running locally (frontend on `http://localhost:3000`, API on `http://localhost:3001`), started with `yarn dev` or `yarn start`

## Setup

```bash
npm install
npx playwright install chromium
cp .env.example .env    # Windows PowerShell: copy .env.example .env
```

## Running the tests

```bash
npm test             # setup + e2e
npm run test:e2e     # e2e project only
npm run test:headed  # visible browser
npm run test:uimode  # Playwright UI Mode
npm run report       # open the last HTML report
npm run lint         # ESLint
npm run typecheck    # TypeScript check
```

## Configuration

Values live in `.env` (see `.env.example`): `BASE_URL`, `API_URL`, `TEST_USERNAME`, `TEST_PASSWORD`. `TEST_USERNAME` and `TEST_PASSWORD` are required: the code has no credentials embedded and fails with a clear message if they are missing. The values in `.env.example` are the public demo credentials of the application's seed data.

## Security and sensitive data

- No real credentials or personal data in this repository. The only credentials are the public demo ones that the application itself documents for its seed data.
- No credentials in the code: they are read from `.env` only (git-ignored). `.env.example` only lists variable names and the demo values.
- The saved session (`playwright/.auth/`), HTML reports and traces are git-ignored, because they contain session cookies and the credentials typed during the tests.
- Test users and bank accounts are generated with faker, never taken from real people.
- Dependencies are installed from the official npm registry, with the lockfile committed.

## License

MIT
