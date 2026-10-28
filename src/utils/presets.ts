/**
 * Built-in Presets
 *
 * Quickstart configurations for common use cases.
 * Usage: `npx siteforge init --preset saas-az`
 */

import type { SiteforgeConfig } from '../types/config.js';

type PresetName =
  | 'saas-az'
  | 'saas-global'
  | 'portfolio-minimal'
  | 'blog-mdx'
  | 'landing-basic';

const PRESETS: Record<PresetName, Partial<SiteforgeConfig>> = {
  'saas-az': {
    productType: 'saas',
    regional: {
      region: 'AZ',
      currency: 'AZN',
      languages: ['az', 'tr', 'en'],
      defaultLanguage: 'az',
      i18nLibrary: 'next-intl',
    },
    payment: {
      enabled: true,
      provider: 'paddle',
      models: ['subscription'],
      generateWebhook: true,
      generateInvoice: false,
    },
    email: {
      provider: 'mailcow',
      templateEngine: 'react-email',
      formSystem: 'react-hook-form-zod',
    },
    deployment: {
      target: 'self-host-vps',
      generateDockerfile: true,
      cicd: 'github-actions',
      generateEnvExample: true,
    },
  },

  'saas-global': {
    productType: 'saas',
    regional: {
      region: 'global',
      currency: 'USD',
      languages: ['en'],
      defaultLanguage: 'en',
      i18nLibrary: 'none',
    },
    payment: {
      enabled: true,
      provider: 'stripe',
      models: ['subscription'],
      generateWebhook: true,
      generateInvoice: false,
    },
    email: {
      provider: 'resend',
      templateEngine: 'react-email',
      formSystem: 'react-hook-form-zod',
    },
    deployment: {
      target: 'vercel',
      generateDockerfile: false,
      cicd: 'github-actions',
      generateEnvExample: true,
    },
  },

  'portfolio-minimal': {
    productType: 'portfolio',
    payment: {
      enabled: false,
      provider: 'none',
      models: ['none'],
      generateWebhook: false,
      generateInvoice: false,
    },
    auth: { enabled: false, provider: 'none', methods: [] },
    database: { provider: 'none' },
  },

  'blog-mdx': {
    productType: 'blog',
    cms: { provider: 'mdx' },
    payment: {
      enabled: false,
      provider: 'none',
      models: ['none'],
      generateWebhook: false,
      generateInvoice: false,
    },
  },

  'landing-basic': {
    productType: 'landing',
    payment: {
      enabled: false,
      provider: 'none',
      models: ['none'],
      generateWebhook: false,
      generateInvoice: false,
    },
    auth: { enabled: false, provider: 'none', methods: [] },
    database: { provider: 'none' },
  },
};

export function loadPreset(
  name: string
): Promise<Partial<SiteforgeConfig> | null> {
  if (!(name in PRESETS)) {
    console.warn(`⚠ Unknown preset "${name}". Available: ${Object.keys(PRESETS).join(', ')}`);
    return Promise.resolve(null);
  }
  return Promise.resolve(PRESETS[name as PresetName]);
}

export function listPresets(): PresetName[] {
  return Object.keys(PRESETS) as PresetName[];
}
