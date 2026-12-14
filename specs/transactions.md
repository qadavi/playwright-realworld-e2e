# Money Transactions Test Plan

## Application Overview

This plan covers the "money transactions" area of the Cypress Real World App: creating a payment, creating a request (both via the New Transaction stepper), and the three transaction feed tabs (Everyone, Friends, Mine). All scenarios assume the seed user is already logged in and starts on the transaction feed (Everyone tab), as set up by `tests/e2e/seed.spec.ts`, which resets the database and restores a saved login session. Sign-up/sign-in flows are out of scope and covered by a different plan.

The New Transaction flow is a 3-step stepper: (1) Select Contact: search and pick a user from a list, (2) Payment: enter an amount and a note, then choose "Request" or "Pay", (3) Complete: a success heading ("Paid $X.XX for <note>" or "Requested $X.XX for <note>") with links to return to the feed or create another transaction.

Exploration findings that shaped this plan (details in `specs/exploratory-notes.md`):
- The Amount field auto-formats input with a "$" prefix, keeps decimals, and accepts `0` and a leading `-`. There is no minimum value in the form or in the API. This is a **known gap** (missing validation). It is covered at API level in the API repository (cheaper than the UI), so there are no UI tests for zero or negative amounts here.
- Pay and Request stay disabled until both Amount and Note are filled in. No inline error text was observed.
- Paying more than the balance is **intended behavior**: the app creates a bank transfer withdrawal from the user's bank account to cover the difference and sets the balance to $0.00.
- The contact search shows an empty list, with no message, when nothing matches.
- The feed shows amounts with a sign (`+` for money owed to the user, `-` for money the user paid). Zero and negative amounts render inconsistently (`-0`, `+-$50.00`).
- Everyone (`/`), Friends (`/contacts`) and Mine (`/personal`) are routes that render the same list scoped to different datasets.

## Conventions for generated tests

- Follow `CLAUDE.md`. Final suites are `new-transaction.spec.ts` (section 1) and `transaction-feeds.spec.ts` (section 2); each scenario below names its target suite. Generated files go to `tests/e2e/generated/` first and are merged into the target suites during the adaptation step.
- Use the `contact` and `currentUser` fixtures instead of picking "the first contact" from the list.
- Tag every test with `@transactions`.
- Every test carries the tag `@transactions` and an annotation that points back to its scenario, for example `annotation: { type: 'plan', description: 'specs/transactions.md 1.1' }`, so the report shows which plan item it covers.
- Input validation rules and boundaries belong to the API repository. Do not add UI tests for them here; document the finding in `specs/exploratory-notes.md`.
- Tests in `new-transaction.spec.ts` change the user's data, so the suite resets the database in `beforeEach`. Each test reads its own balance before and after (relative checks) and never depends on another test.

## Test Scenarios

### 1. Creating payments and requests

**Seed:** `tests/e2e/seed.spec.ts`

#### 1.1. pays a contact successfully through the New Transaction flow

**File:** `tests/e2e/generated/create-payment.spec.ts`
**Target suite:** `new-transaction.spec.ts`
**Priority:** P0

**Steps:**
  1. Starting state: seed user is logged in on the feed. Note the account balance in the side panel. Click the 'New' link in the top navigation bar.
    - expect: The New Transaction page opens at step 1 'Select Contact', with a search box and a list of contacts.
  2. Select the known contact (the `contact` fixture) from the list.
    - expect: The stepper advances to step 2 'Payment', showing the contact's name, an 'Amount' field, an 'Add a note' field, and disabled 'Request' and 'Pay' buttons.
  3. Type '35' into the Amount field and a unique generated note into 'Add a note'.
    - expect: The Amount shows a leading '$'. Both 'Request' and 'Pay' become enabled.
  4. Click 'Pay'.
    - expect: The stepper advances to step 3 'Complete' with the heading 'Paid $35.00 for <note>'. 'Return To Transactions' and 'Create Another Transaction' are visible.
  5. Compare the account balance with the one noted in step 1.
    - expect: The balance decreased by exactly $35.00.
  6. Click 'Return To Transactions', then open the 'Mine' tab.
    - expect: The new payment is listed with the note text and the amount formatted as '-$35.00'.

#### 1.2. requests money from a contact successfully through the New Transaction flow

**File:** `tests/e2e/generated/create-request.spec.ts`
**Target suite:** `new-transaction.spec.ts`
**Priority:** P0

**Steps:**
  1. Starting state: seed user logged in on the feed. Note the account balance. Click 'New'.
    - expect: Step 1 'Select Contact' is shown.
  2. Search for the known contact by first name and select the matching result.
    - expect: Only matching contacts are listed. After the click, step 2 'Payment' shows that contact.
  3. Enter '60' as the amount and a unique generated note.
    - expect: 'Request' and 'Pay' are enabled.
  4. Click 'Request'.
    - expect: Step 3 'Complete' shows 'Requested $60.00 for <note>'.
  5. Click 'Return To Transactions' and open the 'Mine' tab.
    - expect: The request is listed with the note text and the amount formatted as '+$60.00'.
  6. Compare the account balance with the one noted in step 1.
    - expect: The balance is unchanged, because a request is only a pending claim.

#### 1.3. Pay and Request stay disabled until both amount and note are provided

**File:** `tests/e2e/generated/new-transaction-required-fields.spec.ts`
**Target suite:** `new-transaction.spec.ts`
**Priority:** P0

**Steps:**
  1. Open the New Transaction page and select the known contact to reach step 2.
    - expect: 'Request' and 'Pay' are disabled.
  2. Type only an amount ('15').
    - expect: Both buttons remain disabled.
  3. Clear the amount and type only a note.
    - expect: Both buttons remain disabled.
  4. Fill in both the amount and the note.
    - expect: Both buttons become enabled.

#### 1.4. searching for a non-existent contact shows an empty list and clearing the search restores it

**File:** `tests/e2e/generated/new-transaction-contact-search.spec.ts`
**Target suite:** `new-transaction.spec.ts`
**Priority:** P2

**Steps:**
  1. Open the New Transaction page at step 1.
    - expect: At least one contact is visible.
  2. Type a search term that matches nobody (a random unique string).
    - expect: The contact list is empty. No "no results" message exists in the app, so do not assert one.
  3. Clear the search box using the keyboard (select all, then delete), not a script.
    - expect: The full contact list is shown again. If it is not restored, report it in `specs/exploratory-notes.md` instead of weakening the assertion.

#### 1.5. paying more than the balance is covered by a bank withdrawal

**File:** `tests/e2e/generated/new-transaction-insufficient-balance.spec.ts`
**Target suite:** `new-transaction.spec.ts`
**Priority:** P1

**Steps:**
  1. Note the current account balance in the side panel.
    - expect: A dollar balance is displayed.
  2. Open the New Transaction page, select the known contact, and enter an amount larger than the balance (for example, the balance in dollars plus 500, rounded up) and a unique generated note.
    - expect: 'Pay' is enabled. There is no client-side balance check.
  3. Click 'Pay'.
    - expect: The payment succeeds ('Paid $X.XX for <note>').
  4. Read the account balance again.
    - expect: The balance is $0.00.
  5. Using the API setup helpers (bank transfers lookup), check the bank transfers of the current user.
    - expect: A withdrawal was created for the current user to cover the difference. This is the intended behavior of the app.
  6. Note: this scenario leaves the balance at $0.00. That is why every test starts from a database reset: a later payment would otherwise take the withdrawal path too and its balance check would fail.

#### 1.6. pays amounts with decimals and the smallest amount of one cent

**File:** `tests/e2e/generated/new-transaction-decimal-amounts.spec.ts`
**Target suite:** `new-transaction.spec.ts`
**Priority:** P1
**Technique:** boundary value analysis on the amount: an amount with one decimal place, and the smallest valid amount (one cent). Run the steps once per value; in the final suite this becomes one parametrized test per value.

**Values:**
  - amount with one decimal place: type '12.5', expect '$12.50' (1250 cents)
  - smallest amount of one cent: type '0.01', expect '$0.01' (1 cent)

**Steps:**
  1. Note the account balance in the side panel. Open the New Transaction page and select the known contact.
    - expect: Step 2 'Payment' is shown.
  2. Type the amount for the current value and a unique generated note.
    - expect: The field keeps the decimals. 'Pay' is enabled.
  3. Click 'Pay'.
    - expect: Step 3 'Complete' shows 'Paid <amount formatted with 2 decimals> for <note>'.
  4. Read the account balance again.
    - expect: The balance decreased by exactly the amount in cents.
  5. Return to the feed and open the 'Mine' tab.
    - expect: The payment is listed with the amount formatted with 2 decimals and the minus sign. If the formatting differs (as it did for zero), record it in `specs/exploratory-notes.md` instead of weakening the assertion.

### 2. Transaction feed tabs

**Seed:** `tests/e2e/seed.spec.ts`

#### 2.1. Everyone, Friends and Mine tabs show a correctly scoped list

**File:** `tests/e2e/generated/feed-tabs-scoping.spec.ts`
**Target suite:** `transaction-feeds.spec.ts`
**Priority:** P1

**Steps:**
  1. Starting state: seed user logged in on the feed.
    - expect: The 'Everyone' tab is selected and the URL is '/'. The list has transactions.
  2. In 'Everyone', look at the participants of the listed transactions.
    - expect: At least one transaction does not involve the current user, so the list is not limited to the user.
  3. Click the 'Friends' tab.
    - expect: The URL is '/contacts', 'Friends' is the only selected tab, and the list is shown.
  4. Click the 'Mine' tab.
    - expect: The URL is '/personal', 'Mine' is the only selected tab, and every listed transaction involves the current user (the user's full name appears in each item).
  5. Click 'Everyone' again.
    - expect: The URL returns to '/' and the unscoped list is back.

#### 2.2. tab selection follows the URL and survives a reload

**File:** `tests/e2e/generated/feed-tabs-navigation.spec.ts`
**Target suite:** `transaction-feeds.spec.ts`
**Priority:** P1

**Steps:**
  1. Starting state: seed user logged in on the feed.
    - expect: Three tabs exist ('Everyone', 'Friends', 'Mine') and 'Everyone' is selected.
  2. Click 'Friends', then 'Mine'.
    - expect: Exactly one tab is selected at any time, and the list changes with each click.
  3. With 'Mine' selected, reload the page.
    - expect: The URL stays '/personal' and 'Mine' is still selected with its list.
  4. Navigate directly to '/'.
    - expect: 'Everyone' is selected again.

## Plan review

Changes made to the planner's first draft after reading the application source and comparing it with testing best practices:
- The scenario about paying more than the balance expected a rejected payment. The app intentionally covers the difference with a bank withdrawal, so it asserts the real behavior (1.5).
- Zero and negative amounts are not covered by UI tests. The missing validation is in the API, so it is covered there (cheaper level of the test pyramid) and documented in `specs/exploratory-notes.md`.
- A scenario with decimal amounts and the smallest amount of one cent was added (1.6), using boundary value analysis.
- Scenarios were grouped into two suites instead of one file each, to follow the project conventions (one login per suite, lean scenarios).
- "First contact in the list" was replaced by the `contact` fixture, to keep the tests deterministic.
- Scenario 2.1 no longer needs hand-built data. It asserts scoping through the URL, the selected tab and the participants shown in each list.
- The suite resets the database before each test (not once per suite), because scenario 1.5 leaves the balance at $0.00 and would otherwise make later tests depend on the order they run in.
