/**
 * Phase stubs — minimal implementations so the project compiles.
 * Each will be expanded with full prompts in follow-up PRs.
 *
 * This file re-exports all stub question modules. The real question
 * logic for `design.ts` and `project-name.ts` lives in their own files;
 * everything else here is a placeholder returning sensible defaults.
 */

import { select } from '@inquirer/prompts';
import type {
  ProductType,
  Framework,
  SectionKey,
  RegionalConfig,
  PaymentConfig,
  AuthConfig,
  DatabaseConfig,
  CmsConfig,
  EmailConfig,
  SeoConfig,
  DeploymentConfig,
  StackConfig,
  BrainstormContext,
} from '../types/config.js';

// ---------- product-type.ts ----------
export async function askProductType(opts: {
  default?: ProductType;
  skip: boolean;
}): Promise<ProductType> {
  if (opts.skip && opts.default) return opts.default;
  return await select<ProductType>({
    message: 'What kind of site are you building?',
    default: opts.default ?? 'saas',
    choices: [
      { name: 'Landing Page', value: 'landing' },
      { name: 'Portfolio', value: 'portfolio' },
      { name: 'SaaS / Startup', value: 'saas' },
      { name: 'Blog', value: 'blog' },
      { name: 'E-commerce', value: 'ecommerce' },
      { name: 'Dashboard', value: 'dashboard' },
      { name: 'Custom', value: 'custom' },
    ],
  });
}

// ---------- framework.ts ----------
export async function askFramework(opts: { skip: boolean }): Promise<Framework> {
  if (opts.skip) return 'nextjs';
  return await select<Framework>({
    message: 'Framework:',
    default: 'nextjs',
    choices: [
      { name: 'Next.js 15 (App Router)', value: 'nextjs' },
      { name: 'Astro 5', value: 'astro' },
      { name: 'React + Vite', value: 'vite-react' },
      { name: 'Static HTML/CSS/JS', value: 'static-html' },
    ],
  });
}

// ---------- sections.ts ----------
export function askSections(opts: {
  productType: ProductType;
  brainstorm: BrainstormContext | null;
  skip: boolean;
}): Promise<SectionKey[]> {
  // TODO: full checkbox flow
  void opts;
  return Promise.resolve(['navigation', 'hero', 'features', 'pricing', 'faq', 'footer']);
}

// ---------- regional.ts ----------
export function askRegional(opts: {
  defaults: { regional: RegionalConfig };
  brainstorm: BrainstormContext | null;
  skip: boolean;
}): Promise<RegionalConfig> {
  // TODO: full flow with detection feedback
  void opts;
  return Promise.resolve(opts.defaults.regional);
}

// ---------- payment.ts ----------
export function askPayment(opts: {
  regional: RegionalConfig;
  brainstorm: BrainstormContext | null;
  skip: boolean;
}): Promise<PaymentConfig> {
  void opts;
  return Promise.resolve({
    enabled: false,
    provider: 'none',
    models: ['none'],
    generateWebhook: false,
    generateInvoice: false,
  });
}

// ---------- auth-database.ts ----------
export function askAuthDatabase(opts: { skip: boolean }): Promise<{
  auth: AuthConfig;
  database: DatabaseConfig;
}> {
  void opts;
  return Promise.resolve({
    auth: { enabled: false, provider: 'none', methods: [] },
    database: { provider: 'none' },
  });
}

// ---------- cms.ts ----------
export function askCms(opts: {
  productType: ProductType;
  skip: boolean;
}): Promise<CmsConfig> {
  void opts;
  return Promise.resolve({ provider: 'hardcoded' });
}

// ---------- email.ts ----------
export function askEmail(opts: {
  regional: RegionalConfig;
  skip: boolean;
}): Promise<EmailConfig> {
  void opts;
  return Promise.resolve({
    provider: 'none',
    templateEngine: 'none',
    formSystem: 'none',
  });
}

// ---------- seo-legal.ts ----------
export function askSeoLegal(opts: {
  regional: RegionalConfig;
  skip: boolean;
}): Promise<SeoConfig> {
  void opts;
  return Promise.resolve({
    package: 'full',
    dynamicOgImage: true,
    structuredData: true,
    legalPages: ['privacy', 'terms', 'cookies'],
    cookieBanner: true,
  });
}

// ---------- deployment.ts ----------
export function askDeployment(opts: {
  regional: RegionalConfig;
  skip: boolean;
}): Promise<DeploymentConfig> {
  void opts;
  return Promise.resolve({
    target: 'vercel',
    generateDockerfile: false,
    cicd: 'github-actions',
    generateEnvExample: true,
  });
}

// ---------- stack.ts ----------
export function askStack(opts: {
  framework: Framework;
  skip: boolean;
}): Promise<Omit<StackConfig, 'framework'>> {
  void opts;
  return Promise.resolve({
    typescript: true,
    typescriptStrict: true,
    css: 'tailwind-shadcn',
    validation: 'zod',
    analytics: 'none',
    errorTracking: 'none',
    testing: 'none',
  });
}
