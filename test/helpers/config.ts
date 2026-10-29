/**
 * Test fixture: a complete, valid SiteforgeConfig with per-slice overrides.
 */

import type { SiteforgeConfig } from '../../src/types/config.js';

export type ConfigOverrides = {
  [K in keyof SiteforgeConfig]?: SiteforgeConfig[K] extends unknown[]
    ? SiteforgeConfig[K]
    : SiteforgeConfig[K] extends object | undefined
      ? Partial<NonNullable<SiteforgeConfig[K]>>
      : SiteforgeConfig[K];
};

export function baseConfig(): SiteforgeConfig {
  return {
    version: '0.1.2',
    createdAt: '2026-04-14T12:00:00.000Z',
    projectName: 'demo-site',
    productType: 'saas',
    regional: {
      region: 'US',
      currency: 'USD',
      languages: ['en'],
      defaultLanguage: 'en',
      i18nLibrary: 'none',
    },
    payment: {
      enabled: false,
      provider: 'none',
      models: ['none'],
      generateWebhook: false,
      generateInvoice: false,
    },
    auth: { enabled: false, provider: 'none', methods: [] },
    database: { provider: 'none' },
    cms: { provider: 'hardcoded' },
    email: { provider: 'resend', templateEngine: 'react-email', formSystem: 'react-hook-form-zod' },
    seo: {
      package: 'full',
      dynamicOgImage: true,
      structuredData: true,
      legalPages: ['privacy', 'terms', 'cookies'],
      cookieBanner: true,
    },
    deployment: {
      target: 'vercel',
      generateDockerfile: false,
      cicd: 'github-actions',
      generateEnvExample: true,
    },
    design: {
      style: 'minimalist-modern',
      referenceSites: [],
      mood: ['professional', 'modern'],
      layoutDensity: 'spacious',
      borderRadius: 'rounded',
      shadow: 'soft',
      background: 'solid',
      primaryColor: '#6366f1',
      paletteMode: 'single-accent',
      theme: 'system',
      typography: 'modern-sans',
      typeScale: 'balanced',
      componentStyle: 'flat',
      buttonStyle: 'solid-rounded',
      iconStyle: 'outline',
      iconLibrary: 'lucide',
      imageStyle: 'screenshots',
      animation: 'medium',
      heroLayout: 'centered',
    },
    sections: ['navigation', 'hero', 'features', 'pricing', 'faq', 'footer'],
    stack: {
      framework: 'nextjs',
      typescript: true,
      typescriptStrict: true,
      css: 'tailwind-shadcn',
      validation: 'zod',
      analytics: 'none',
      errorTracking: 'none',
      testing: 'none',
    },
  };
}

/** Builds a config, shallow-merging each overridden slice into the base */
export function makeConfig(overrides: ConfigOverrides = {}): SiteforgeConfig {
  const base = baseConfig();
  const merged: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(overrides)) {
    const current = (base as unknown as Record<string, unknown>)[key];
    merged[key] =
      value !== null &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      current !== null &&
      typeof current === 'object' &&
      !Array.isArray(current)
        ? { ...current, ...value }
        : value;
  }
  return merged as unknown as SiteforgeConfig;
}
