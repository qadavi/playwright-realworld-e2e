import { APIRequestContext, expect } from '@playwright/test';
import { env } from './env';

// API calls used only as test setup / data lookup (the API itself is tested in another repo)

export interface SeedUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  balance: number; // in cents
}

export interface NewUser {
  firstName: string;
  lastName: string;
  username: string;
  password: string;
}

/** Restores the database to the seed data. */
export async function resetDatabase(request: APIRequestContext) {
  const response = await request.post(`${env.apiUrl}/testData/seed`);
  expect(response.ok(), 'database reset should succeed').toBeTruthy();
}

/** Returns the users currently in the database (never hardcode seed data in tests). */
export async function getUsers(request: APIRequestContext): Promise<SeedUser[]> {
  const response = await request.get(`${env.apiUrl}/testData/users`);
  expect(response.ok(), 'users lookup should succeed').toBeTruthy();
  return (await response.json()).results;
}

/** Creates a user without going through the sign up form. */
export async function createUser(request: APIRequestContext, user: NewUser) {
  const response = await request.post(`${env.apiUrl}/users`, { data: user });
  expect(response.status(), 'user creation should succeed').toBe(201);
}
