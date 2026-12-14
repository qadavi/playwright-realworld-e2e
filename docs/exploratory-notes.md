# Exploratory testing notes

Notes from the exploratory sessions on the Cypress Real World App. The test plans derived from them live in `specs/`.

## Session 1: money transactions

- **Date:** 2026-12-13
- **Charter:** explore creating a payment, creating a request and the Everyone, Friends and Mine feeds, looking for risky behavior.
- **Method:** exploration with the Playwright planner agent, starting logged in as the seed user. Findings below were then checked against the application source code where possible.
- **Output:** [`specs/transactions.md`](../specs/transactions.md)

### Findings

**A payment or request of $0 is accepted**
- Observed: with amount `0` and a note, Pay and Request become enabled and the payment succeeds. The feed shows `-0` instead of `-$0.00`.
- Source check: the form schema only requires a number (`number().required(...)`), and the API only validates that the value is numeric. There is no minimum value in either place.
- Status: missing validation. To be covered at API level in the API repository (cheaper than the UI). No UI test in this repo.

**A negative amount is accepted**
- Observed: the field accepts `-50`, a request is created, and the feed renders a doubled sign (`+-$50.00`).
- Source check: same as above, no minimum value in the form or in the API.
- Status: missing validation. To be covered at API level in the API repository. No UI test in this repo.

**Paying more than the balance is NOT a defect**
- First hypothesis (from the exploration): the app should reject the payment, and it does not.
- Source check: when the balance is not enough, the app creates a bank transfer withdrawal from the user's bank account to cover the difference and sets the balance to $0.00. This is intentional behavior.
- Status: hypothesis rejected. The scenario is rewritten to assert the real behavior.

**Pay and Request are disabled without any explanation**
- Observed: both buttons stay disabled until the amount and the note are filled in, with no inline error text.
- Source check: the form defines the messages "Please enter a valid amount" and "Please enter a note", but they did not appear during the exploration.
- Status: UX observation. To be re-checked by hand to see when those messages show up.

**Contact search with no match shows an empty list with no message**
- Observed: searching for a name that matches nobody shows an empty list and no "no results" text.
- Source check: no "no results" message was found in the contact search components.
- Status: UX observation, not a functional defect.

**Clearing the contact search may not restore the list (unconfirmed)**
- Observed: clearing the search field through a script did not bring the full list back.
- Status: not confirmed. A script is not a real user path, so it must be re-checked with keyboard input before it is reported.
