import path from 'path';
import dotenv from 'dotenv';

// Load variables from the .env file in the project root (if it exists).
dotenv.config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing environment variable "${name}". Copy .env.example to .env and fill it in.`,
    );
  }
  return value;
}

function list(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Central place for all environment-based configuration. */
export const env = {
  baseUrl: required('BASE_URL'),
  password: required('PASSWORD'),
  /** Users that each run the full suite. */
  users: list(required('USERS')),
  /** Browsers to run on. Default: chromium. Example: BROWSERS=chromium,firefox,webkit */
  browsers: list(process.env.BROWSERS ?? 'chromium'),
} as const;
