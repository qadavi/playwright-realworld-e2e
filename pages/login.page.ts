import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly rememberMe: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;
  readonly signUpLink: Locator;

  constructor(private readonly page: Page) {
    this.username = page.getByLabel(/^username/i);
    this.password = page.getByLabel(/^password/i);
    this.rememberMe = page.getByRole('checkbox', { name: 'Remember me' });
    this.submitButton = page.getByRole('button', { name: 'Sign In' });
    this.errorMessage = page.getByTestId('signin-error');
    this.signUpLink = page.getByRole('link', { name: /sign up/i });
  }

  async goto() {
    await this.page.goto('/signin');
  }

  async login(username: string, password: string, options: { rememberMe?: boolean } = {}) {
    await this.username.fill(username);
    await this.password.fill(password);
    if (options.rememberMe) {
      await this.rememberMe.check();
    }
    await this.submitButton.click();
  }
}
