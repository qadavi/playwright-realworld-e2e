import { Locator, Page } from '@playwright/test';
import type { SeedUser } from '../utils/api';

export class NewTransactionPage {
  readonly newButton: Locator;
  readonly userSearch: Locator;
  readonly amount: Locator;
  readonly note: Locator;
  readonly payButton: Locator;
  readonly requestButton: Locator;
  readonly successAlert: Locator;
  readonly selectContactStep: Locator;
  readonly returnToTransactionsLink: Locator;
  readonly createAnotherButton: Locator;

  constructor(private readonly page: Page) {
    this.newButton = page.getByTestId('nav-top-new-transaction');
    this.userSearch = page.getByTestId('user-list-search-input');
    this.amount = page.getByPlaceholder('Amount');
    this.note = page.getByPlaceholder('Add a note');
    this.payButton = page.getByRole('button', { name: 'Pay', exact: true });
    this.requestButton = page.getByRole('button', { name: 'Request', exact: true });
    this.successAlert = page.getByTestId('alert-bar-success');
    this.selectContactStep = page.getByText('Select Contact');
    this.returnToTransactionsLink = page.getByRole('link', { name: 'Return To Transactions' });
    this.createAnotherButton = page.getByRole('button', { name: 'Create Another Transaction' });
  }

  async open() {
    await this.newButton.click();
  }

  userItem(user: SeedUser): Locator {
    return this.page.getByTestId(`user-list-item-${user.id}`);
  }

  /** Heading with the recipient's full name, shown once a contact is selected. */
  recipientHeading(user: SeedUser): Locator {
    return this.page.getByRole('heading', { name: `${user.firstName} ${user.lastName}` });
  }

  /** Confirmation heading, e.g. "Paid $35.00 for <note>" or "Requested $60.00 for <note>". */
  confirmation(action: 'Paid' | 'Requested', amount: string, note: string): Locator {
    return this.page.getByRole('heading', { name: `${action} ${amount} for ${note}` });
  }

  async selectUser(user: SeedUser) {
    await this.userSearch.fill(user.firstName);
    await this.userItem(user).click();
  }

  async fillDetails(amount: string, note: string) {
    await this.amount.fill(amount);
    await this.note.fill(note);
  }
}
