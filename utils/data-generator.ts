import { faker } from '@faker-js/faker';
import { env } from './env';
import type { NewUser } from './api';

// Keeps generated data unique across runs against the same (non reset) database
const runId = Date.now().toString(36);

export function buildUser(): NewUser {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    username: `qa_${runId}_${faker.string.alphanumeric(4)}`,
    password: env.password,
  };
}

export function buildBankAccount() {
  return {
    bankName: `${faker.company.name()} Bank`,
    routingNumber: faker.string.numeric(9),
    accountNumber: faker.string.numeric(9),
  };
}

export function uniqueText(prefix: string): string {
  return `${prefix} ${faker.string.alphanumeric(6)}`;
}
