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

  constructor(private readonly page: Page) {
    this.newButton = page.getByTestId('nav-top-new-transaction');
    this.userSearch = page.getByTestId('user-list-search-input');
    this.amount = page.getByPlaceholder('Amount');
    this.note = page.getByPlaceholder('Add a note');
    this.payButton = page.getByRole('button', { name: 'Pay', exact: true });
    this.requestButton = page.getByRole('button', { name: 'Request', exact: true });
    this.successAlert = page.getByTestId('alert-bar-success');
  }

  async open() {
    await this.newButton.click();
  }

  userItem(user: SeedUser): Locator {
    return this.page.getByTestId(`user-list-item-${user.id}`);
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
