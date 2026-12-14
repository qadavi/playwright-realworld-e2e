import { Locator, Page } from '@playwright/test';

export interface BankAccountData {
  bankName: string;
  routingNumber: string;
  accountNumber: string;
}

// Shared by the onboarding dialog and the "Bank Accounts" page
export class BankAccountForm {
  readonly bankName: Locator;
  readonly routingNumber: Locator;
  readonly accountNumber: Locator;
  readonly saveButton: Locator;

  constructor(page: Page) {
    this.bankName = page.getByPlaceholder('Bank Name');
    this.routingNumber = page.getByPlaceholder('Routing Number');
    this.accountNumber = page.getByPlaceholder('Account Number');
    this.saveButton = page.getByRole('button', { name: 'Save' });
  }

  async fill(data: BankAccountData) {
    await this.bankName.fill(data.bankName);
    await this.routingNumber.fill(data.routingNumber);
    await this.accountNumber.fill(data.accountNumber);
  }
}
