import { Locator, Page } from '@playwright/test';
import { BankAccountForm } from './bank-account-form.component';

// Dialog shown to a user that just signed up and has no bank account yet
export class OnboardingDialog {
  readonly dialog: Locator;
  readonly title: Locator;
  readonly content: Locator;
  readonly nextButton: Locator; // labelled "Next", and "Done" on the last step
  readonly bankAccountForm: BankAccountForm;

  constructor(page: Page) {
    this.dialog = page.getByTestId('user-onboarding-dialog');
    this.title = page.getByTestId('user-onboarding-dialog-title');
    this.content = page.getByTestId('user-onboarding-dialog-content');
    this.nextButton = this.dialog.getByRole('button', { name: /^(next|done)$/i });
    this.bankAccountForm = new BankAccountForm(page);
  }
}
