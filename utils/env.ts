import 'dotenv/config';

// Credentials come only from the environment (.env), never from the code
function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

export const env = {
  baseUrl: process.env.BASE_URL ?? 'http://localhost:3000',
  apiUrl: process.env.API_URL ?? 'http://localhost:3001',
  username: required('TEST_USERNAME'),
  password: required('TEST_PASSWORD'),
};

// Session saved by the setup project (git-ignored)
export const STORAGE_STATE = 'playwright/.auth/user.json';

// Use with test.use() for scenarios that must run as a visitor with no session
export const NO_SESSION = { cookies: [], origins: [] };
