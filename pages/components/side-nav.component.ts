import { Locator, Page } from '@playwright/test';
import { parseCurrencyToCents } from '../../utils/currency';

export class SideNav {
  readonly username: Locator;
  readonly balance: Locator;
  readonly signOut: Locator;

  constructor(page: Page) {
    this.username = page.getByTestId('sidenav-username');
    this.balance = page.getByTestId('sidenav-user-balance');
    this.signOut = page.getByTestId('sidenav-signout');
  }

  async balanceInCents(): Promise<number> {
    return parseCurrencyToCents(await this.balance.innerText());
  }
}
