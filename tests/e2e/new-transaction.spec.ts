import { test, expect } from '../../fixtures';
import { resetDatabase } from '../../utils/api';
import { uniqueText } from '../../utils/data-generator';

test.describe('New transaction', () => {
  // The suite changes balances and the feed, so every test starts from the seed data
  test.beforeEach(async ({ request }) => {
    await resetDatabase(request);
  });

  test(
    'pays a contact and updates the balance and the feed',
    { tag: '@transactions', annotation: { type: 'plan', description: 'specs/transactions.md 1.1' } },
    async ({ newTransactionPage, transactionFeed, sideNav, contact }) => {
      const note = uniqueText('payment');
      let balanceBeforeCents = 0;

      await test.step('Open the New Transaction page and note the balance', async () => {
        await transactionFeed.goto();
        balanceBeforeCents = await sideNav.balanceInCents();
        await newTransactionPage.open();
        await expect(newTransactionPage.selectContactStep).toBeVisible();
        await expect(newTransactionPage.userItem(contact)).toBeVisible();
      });

      await test.step('Select the contact', async () => {
        await newTransactionPage.selectUser(contact);
        await expect(newTransactionPage.recipientHeading(contact)).toBeVisible();
      });

      await test.step('Fill in the amount and a note', async () => {
        await newTransactionPage.fillDetails('35', note);
        await expect(newTransactionPage.amount).toHaveValue('$35');
      });

      await test.step('Pay', async () => {
        await newTransactionPage.payButton.click();
        await expect(newTransactionPage.confirmation('Paid', '$35.00', note)).toBeVisible();
        await expect(newTransactionPage.returnToTransactionsLink).toBeVisible();
        await expect(newTransactionPage.createAnotherButton).toBeVisible();
      });

      await test.step('The balance decreased by the paid amount', async () => {
        // The side panel refreshes asynchronously, so poll instead of reading a stale value
        await expect.poll(() => sideNav.balanceInCents()).toBe(balanceBeforeCents - 3500);
      });

      await test.step("The payment appears in the 'Mine' tab", async () => {
        await newTransactionPage.returnToTransactionsLink.click();
        await transactionFeed.mineTab.click();
        const payment = transactionFeed.transactionByNote(note);
        await expect(payment).toBeVisible();
        await expect(payment.getByText('-$35.00')).toBeVisible();
      });
    },
  );

  test(
    'requests money from a contact without changing the balance',
    { tag: '@transactions', annotation: { type: 'plan', description: 'specs/transactions.md 1.2' } },
    async ({ newTransactionPage, transactionFeed, sideNav, contact }) => {
      const note = uniqueText('request');
      let balanceBeforeCents = 0;

      await test.step('Open the New Transaction page and note the balance', async () => {
        await transactionFeed.goto();
        balanceBeforeCents = await sideNav.balanceInCents();
        await newTransactionPage.open();
        await expect(newTransactionPage.selectContactStep).toBeVisible();
      });

      await test.step('Search for the contact by first name and select it', async () => {
        await newTransactionPage.selectUser(contact);
        await expect(newTransactionPage.recipientHeading(contact)).toBeVisible();
      });

      await test.step('Fill in the amount and a note', async () => {
        await newTransactionPage.fillDetails('60', note);
      });

      await test.step('Request', async () => {
        await newTransactionPage.requestButton.click();
        await expect(newTransactionPage.confirmation('Requested', '$60.00', note)).toBeVisible();
      });

      await test.step("The request appears in the 'Mine' tab", async () => {
        await newTransactionPage.returnToTransactionsLink.click();
        await transactionFeed.mineTab.click();
        const request = transactionFeed.transactionByNote(note);
        await expect(request).toBeVisible();
        await expect(request.getByText('+$60.00')).toBeVisible();
      });

      await test.step('The balance did not change', async () => {
        expect(await sideNav.balanceInCents()).toBe(balanceBeforeCents);
      });
    },
  );

  test(
    'keeps Pay and Request disabled until both amount and note are filled in',
    { tag: '@transactions', annotation: { type: 'plan', description: 'specs/transactions.md 1.3' } },
    async ({ newTransactionPage, transactionFeed, contact }) => {
      const note = uniqueText('required fields');

      await test.step('Select a contact: both buttons start disabled', async () => {
        await transactionFeed.goto();
        await newTransactionPage.open();
        await newTransactionPage.selectUser(contact);
        await expect(newTransactionPage.requestButton).toBeDisabled();
        await expect(newTransactionPage.payButton).toBeDisabled();
      });

      await test.step('Only the amount: still disabled', async () => {
        await newTransactionPage.amount.fill('15');
        await expect(newTransactionPage.requestButton).toBeDisabled();
        await expect(newTransactionPage.payButton).toBeDisabled();
      });

      await test.step('Only the note: still disabled', async () => {
        await newTransactionPage.amount.fill('');
        await newTransactionPage.note.fill(note);
        await expect(newTransactionPage.requestButton).toBeDisabled();
        await expect(newTransactionPage.payButton).toBeDisabled();
      });

      await test.step('Amount and note: both enabled', async () => {
        await newTransactionPage.amount.fill('15');
        await expect(newTransactionPage.requestButton).toBeEnabled();
        await expect(newTransactionPage.payButton).toBeEnabled();
      });
    },
  );
});
