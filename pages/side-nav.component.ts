import { Locator, Page } from '@playwright/test';

/** Converts text such as "$1,509.53" into cents (150953). */
function parseCurrencyToCents(text: string): number {
  const value = Number(text.replace(/[^0-9.-]/g, ''));
  if (Number.isNaN(value)) {
    throw new Error(`Cannot parse currency value: "${text}"`);
  }
  return Math.round(value * 100);
}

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
