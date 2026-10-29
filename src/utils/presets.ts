/**
 * Built-in Presets
 *
 * Quickstart configurations for common use cases.
 * Usage: `npx siteforge init --preset saas-az`
 *
 * A preset is one layer of the defaults cascade (see questions/defaults.ts):
 * it overrides regional defaults, and is itself overridden by brainstorm
 * suggestions and by the user's answers. Anything a preset leaves out is
 * derived from the product type and region.
 */

import type { DefaultsLayer } from '../types/config.js';

export const PRESET_NAMES = [
  'saas-az',
  'saas-global',
  'portfolio-minimal',
  'blog-mdx',
  'landing-basic',
] as const;
export type PresetName = (typeof PRESET_NAMES)[number];

const NO_PAYMENT: DefaultsLayer['payment'] = {
  enabled: false,
  provider: 'none',
  models: ['none'],
  generateWebhook: false,
  generateInvoice: false,
};

const PRESETS: Record<PresetName, DefaultsLayer> = {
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
    payment: NO_PAYMENT,
    auth: { enabled: false, provider: 'none', methods: [] },
    database: { provider: 'none' },
    // "minimal" — quiet design, motion limited to hover/fade
    design: { style: 'minimalist-modern', animation: 'subtle' },
  },

  'blog-mdx': {
    productType: 'blog',
    cms: { provider: 'mdx' },
    payment: NO_PAYMENT,
  },

  'landing-basic': {
    productType: 'landing',
    payment: NO_PAYMENT,
    auth: { enabled: false, provider: 'none', methods: [] },
    database: { provider: 'none' },
  },
};

export function isPresetName(name: string): name is PresetName {
  return (PRESET_NAMES as readonly string[]).includes(name);
}

/** Returns a fresh copy of the preset layer, or null for an unknown name */
export function loadPreset(name: string): DefaultsLayer | null {
  return isPresetName(name) ? structuredClone(PRESETS[name]) : null;
}

export function listPresets(): PresetName[] {
  return [...PRESET_NAMES];
}
