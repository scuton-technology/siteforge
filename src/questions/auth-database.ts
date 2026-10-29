/**
 * Phase 7 — Auth & Database
 *
 * The database is asked even without auth (e.g. a catalogue or a
 * waitlist still needs storage). Its default follows the auth answer:
 * Supabase auth suggests the Supabase database, other providers Postgres.
 */

import { checkbox, confirm, select } from '@inquirer/prompts';
import { NO_AUTH, suggestDatabase } from './defaults.js';
import { printPhaseHeader } from './ui.js';
import type {
  AuthConfig,
  AuthMethod,
  AuthProvider,
  DatabaseConfig,
  DatabaseProvider,
} from '../types/config.js';

export interface AuthDatabaseAnswer {
  auth: AuthConfig;
  database: DatabaseConfig;
}

export interface AuthDatabaseOptions {
  defaults: AuthDatabaseAnswer;
  skip: boolean;
}

const PROVIDER_CHOICES: Array<{ name: string; value: Exclude<AuthProvider, 'none'> }> = [
  { name: 'Auth.js (NextAuth)', value: 'nextauth' },
  { name: 'Better Auth', value: 'better-auth' },
  { name: 'Clerk           hosted', value: 'clerk' },
  { name: 'Supabase Auth', value: 'supabase' },
  { name: 'Custom JWT', value: 'custom-jwt' },
];

const METHOD_CHOICES: Array<{ name: string; value: AuthMethod }> = [
  { name: 'Email + password', value: 'email-password' },
  { name: 'Magic link', value: 'magic-link' },
  { name: 'Google', value: 'google' },
  { name: 'GitHub', value: 'github' },
  { name: 'Phone OTP', value: 'phone-otp' },
];

const DATABASE_CHOICES: Array<{ name: string; value: DatabaseProvider }> = [
  { name: 'None', value: 'none' },
  { name: 'PostgreSQL + Prisma', value: 'postgres-prisma' },
  { name: 'PostgreSQL + Drizzle', value: 'postgres-drizzle' },
  { name: 'Supabase', value: 'supabase' },
  { name: 'SQLite + Prisma', value: 'sqlite-prisma' },
  { name: 'MongoDB', value: 'mongodb' },
];

async function askAuth(defaults: AuthConfig): Promise<AuthConfig> {
  const enabled = await confirm({
    message: 'Do users need to sign in (accounts, login)?',
    default: defaults.enabled,
  });
  if (!enabled) return { ...NO_AUTH };

  const provider = await select<AuthProvider>({
    message: 'Auth provider:',
    choices: PROVIDER_CHOICES,
    default: defaults.provider !== 'none' ? defaults.provider : 'nextauth',
  });

  const checkedMethods: AuthMethod[] =
    defaults.methods.length > 0 ? defaults.methods : ['email-password'];
  const methods = await checkbox<AuthMethod>({
    message: 'Sign-in methods:',
    choices: METHOD_CHOICES.map((c) => ({ ...c, checked: checkedMethods.includes(c.value) })),
    required: true,
    validate: (choices) => choices.length > 0 || 'Pick at least one sign-in method',
  });

  return { enabled: true, provider, methods };
}

export async function askAuthDatabase(options: AuthDatabaseOptions): Promise<AuthDatabaseAnswer> {
  if (options.skip) return options.defaults;

  printPhaseHeader(7, 'Auth & database');
  const auth = await askAuth(options.defaults.auth);

  const currentDb = options.defaults.database.provider;
  const provider = await select<DatabaseProvider>({
    message: 'Database:',
    choices: DATABASE_CHOICES,
    default: currentDb !== 'none' ? currentDb : suggestDatabase(auth),
  });

  return { auth, database: { provider } };
}
