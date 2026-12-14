import { Locator, Page } from '@playwright/test';
import type { NewUser } from '../utils/api';

export class SignUpPage {
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly username: Locator;
  readonly password: Locator;
  readonly confirmPassword: Locator;
  readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.title = page.getByRole('heading', { name: 'Sign Up' });
    this.firstName = page.getByLabel(/^first name/i);
    this.lastName = page.getByLabel(/^last name/i);
    this.username = page.getByLabel(/^username/i);
    this.password = page.getByLabel(/^password/i);
    this.confirmPassword = page.getByLabel(/^confirm password/i);
    this.submitButton = page.getByRole('button', { name: 'Sign Up' });
  }

  async goto() {
    await this.page.goto('/signup');
  }

  async fillForm(user: NewUser) {
    await this.firstName.fill(user.firstName);
    await this.lastName.fill(user.lastName);
    await this.username.fill(user.username);
    await this.password.fill(user.password);
    await this.confirmPassword.fill(user.password);
  }
}
