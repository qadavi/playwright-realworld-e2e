import { Locator, Page } from '@playwright/test';

export class TransactionFeedPage {
  readonly everyoneTab: Locator;
  readonly friendsTab: Locator;
  readonly mineTab: Locator;
  readonly list: Locator;
  readonly logo: Locator;

  constructor(private readonly page: Page) {
    this.everyoneTab = page.getByTestId('nav-public-tab');
    this.friendsTab = page.getByTestId('nav-contacts-tab');
    this.mineTab = page.getByTestId('nav-personal-tab');
    this.list = page.getByTestId('transaction-list');
    this.logo = page.getByTestId('app-name-logo');
  }

  /** A feed item identified by its (unique) note. */
  transactionByNote(note: string): Locator {
    return this.list.getByRole('listitem').filter({ hasText: note });
  }

  async goto() {
    await this.page.goto('/');
  }
}
