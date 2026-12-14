import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/login.page';
import { SignUpPage } from '../pages/signup.page';
import { NewTransactionPage } from '../pages/new-transaction.page';
import { TransactionFeedPage } from '../pages/transaction-feed.page';
import { OnboardingDialog } from '../pages/components/onboarding-dialog.component';
import { SideNav } from '../pages/components/side-nav.component';
import { createUser, getUsers, NewUser, SeedUser } from '../utils/api';
import { buildUser } from '../utils/data-generator';
import { env } from '../utils/env';

type PageFixtures = {
  loginPage: LoginPage;
  signUpPage: SignUpPage;
  newTransactionPage: NewTransactionPage;
  transactionFeed: TransactionFeedPage;
  onboardingDialog: OnboardingDialog;
  sideNav: SideNav;
};

type DataFixtures = {
  /** Users currently in the database. */
  users: SeedUser[];
  /** The user the shared session (storageState) belongs to. */
  currentUser: SeedUser;
  /** Another user that can receive payments and requests. */
  contact: SeedUser;
  /** A brand new user created through the API (setup only, no UI steps). */
  registeredUser: NewUser;
};

export const test = base.extend<PageFixtures & DataFixtures>({
  // Only test what we control: block third-party requests.
  // The app loads user avatars from external hosts, which only makes tests slower and less stable.
  context: async ({ context }, use) => {
    const ownHosts = new Set([new URL(env.baseUrl).hostname, new URL(env.apiUrl).hostname]);
    await context.route(
      (url) => url.protocol.startsWith('http') && !ownHosts.has(url.hostname),
      (route) => route.abort(),
    );
    await use(context);
  },

  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signUpPage: async ({ page }, use) => use(new SignUpPage(page)),
  newTransactionPage: async ({ page }, use) => use(new NewTransactionPage(page)),
  transactionFeed: async ({ page }, use) => use(new TransactionFeedPage(page)),
  onboardingDialog: async ({ page }, use) => use(new OnboardingDialog(page)),
  sideNav: async ({ page }, use) => use(new SideNav(page)),

  users: async ({ request }, use) => use(await getUsers(request)),

  currentUser: async ({ users }, use) => {
    const user = users.find((u) => u.username === env.username);
    if (!user) throw new Error(`User "${env.username}" was not found in the database`);
    await use(user);
  },

  contact: async ({ users }, use) => {
    const user = users.find((u) => u.username !== env.username);
    if (!user) throw new Error('No other user found in the database');
    await use(user);
  },

  // The app has no endpoint to delete users, so there is no teardown here
  registeredUser: async ({ request }, use) => {
    const user = buildUser();
    await createUser(request, user);
    await use(user);
  },
});

export { expect };
