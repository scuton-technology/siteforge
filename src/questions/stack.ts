/**
 * Phase 12 — Stack details
 *
 * Styling is limited to Tailwind because every design token in CLAUDE.md
 * is a Tailwind class; validation is limited to Zod because that is the
 * form bundle siteforge pins (generators/dependency-bundles.ts).
 * Static HTML has no build step, so TypeScript is not offered there.
 */

import { confirm, select } from '@inquirer/prompts';
import { printPhaseHeader } from './ui.js';
import type {
  Analytics,
  CssSolution,
  ErrorTracking,
  Framework,
  StackConfig,
  Testing,
  ValidationLib,
} from '../types/config.js';

export type StackAnswer = Omit<StackConfig, 'framework'>;

export interface StackOptions {
  defaults: StackAnswer;
  framework: Framework;
  skip: boolean;
}

const CSS_CHOICES: Array<{ name: string; value: CssSolution }> = [
  { name: 'Tailwind CSS 4 + shadcn/ui', value: 'tailwind-shadcn' },
  { name: 'Tailwind CSS 4', value: 'tailwind' },
];

const VALIDATION_CHOICES: Array<{ name: string; value: ValidationLib }> = [
  { name: 'Zod', value: 'zod' },
  { name: 'None', value: 'none' },
];

const ANALYTICS_CHOICES: Array<{ name: string; value: Analytics }> = [
  { name: 'None', value: 'none' },
  { name: 'Plausible', value: 'plausible' },
  { name: 'Umami', value: 'umami' },
  { name: 'Google Analytics 4', value: 'ga4' },
  { name: 'Vercel Analytics', value: 'vercel-analytics' },
];

const ERROR_TRACKING_CHOICES: Array<{ name: string; value: ErrorTracking }> = [
  { name: 'None', value: 'none' },
  { name: 'Sentry', value: 'sentry' },
  { name: 'GlitchTip', value: 'glitchtip' },
  { name: 'LogRocket', value: 'logrocket' },
];

const TESTING_CHOICES: Array<{ name: string; value: Testing }> = [
  { name: 'None', value: 'none' },
  { name: 'Vitest (unit)', value: 'vitest' },
  { name: 'Vitest + Playwright (unit + e2e)', value: 'vitest-playwright' },
  { name: 'Jest + Cypress', value: 'jest-cypress' },
];

const NO_TYPESCRIPT = { typescript: false, typescriptStrict: false } as const;

async function askTypeScript(defaults: StackAnswer): Promise<Pick<StackAnswer, 'typescript' | 'typescriptStrict'>> {
  const typescript = await confirm({ message: 'Use TypeScript?', default: defaults.typescript });
  if (!typescript) return NO_TYPESCRIPT;
  const typescriptStrict = await confirm({
    message: 'Enable TypeScript strict mode?',
    default: defaults.typescriptStrict,
  });
  return { typescript, typescriptStrict };
}

export async function askStack(options: StackOptions): Promise<StackAnswer> {
  const isStatic = options.framework === 'static-html';
  if (options.skip) {
    return isStatic ? { ...options.defaults, ...NO_TYPESCRIPT } : options.defaults;
  }

  printPhaseHeader(12, 'Stack details');
  const { defaults } = options;
  const ts = isStatic ? NO_TYPESCRIPT : await askTypeScript(defaults);

  const css = await select<CssSolution>({
    message: 'Styling:',
    choices: CSS_CHOICES,
    default: defaults.css,
  });
  const validation = await select<ValidationLib>({
    message: 'Validation library:',
    choices: VALIDATION_CHOICES,
    default: defaults.validation,
  });
  const analytics = await select<Analytics>({
    message: 'Analytics:',
    choices: ANALYTICS_CHOICES,
    default: defaults.analytics,
  });
  const errorTracking = await select<ErrorTracking>({
    message: 'Error tracking:',
    choices: ERROR_TRACKING_CHOICES,
    default: defaults.errorTracking,
  });
  const testing = await select<Testing>({
    message: 'Testing:',
    choices: TESTING_CHOICES,
    default: defaults.testing,
  });

  return { ...ts, css, validation, analytics, errorTracking, testing };
}
