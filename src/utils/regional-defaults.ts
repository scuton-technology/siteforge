/**
 * Regional Defaults Detection
 *
 * Detects the user's likely region from system timezone and locale,
 * then returns sensible defaults for payment, currency, language, etc.
 *
 * This is non-intrusive: user can always override in Phase 5.
 */

import type {
  Region,
  Currency,
  RegionalConfig,
  PaymentProvider,
  EmailProvider,
  DeploymentTarget,
} from '../types/config.js';

export interface RegionalDefaults {
  regional: RegionalConfig;
  suggestedPayment: PaymentProvider;
  suggestedEmail: EmailProvider;
  suggestedDeployment: DeploymentTarget;
}

/**
 * Maps system timezone prefixes to regions.
 * Not exhaustive — falls back to 'global' if unknown.
 */
const TIMEZONE_TO_REGION: Record<string, Region> = {
  'Asia/Baku': 'AZ',
  'Asia/Istanbul': 'TR',
  'Europe/Istanbul': 'TR',
  'America/': 'US',
  'Europe/London': 'EU',
  'Europe/Berlin': 'EU',
  'Europe/Paris': 'EU',
  'Europe/Madrid': 'EU',
  'Europe/Rome': 'EU',
  'Europe/Amsterdam': 'EU',
};

/**
 * Maps an IANA timezone to a region. `timeZone` is injectable for tests;
 * by default the system timezone from Intl is used.
 */
export function detectRegion(timeZone?: string): Region {
  try {
    const timezone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;

    // Exact match first
    const exact = TIMEZONE_TO_REGION[timezone];
    if (exact) {
      return exact;
    }

    // Prefix match for broad zones
    for (const [key, region] of Object.entries(TIMEZONE_TO_REGION)) {
      if (key.endsWith('/') && timezone.startsWith(key)) {
        return region;
      }
    }

    // Europe/* → EU fallback
    if (timezone.startsWith('Europe/')) {
      return 'EU';
    }

    return 'global';
  } catch {
    return 'global';
  }
}

/**
 * Detects the region (from `timeZone` or the system) and returns its defaults.
 */
export function detectRegionalDefaults(timeZone?: string): RegionalDefaults {
  return getRegionalDefaults(detectRegion(timeZone));
}

/**
 * Returns the full set of regional defaults for a region.
 * Each region gets defaults tuned to its ecosystem. Always a fresh object.
 */
export function getRegionalDefaults(region: Region): RegionalDefaults {
  switch (region) {
    case 'AZ':
      return {
        regional: {
          region: 'AZ',
          currency: 'AZN',
          languages: ['az', 'tr', 'en'],
          defaultLanguage: 'az',
          i18nLibrary: 'next-intl',
        },
        suggestedPayment: 'paddle',
        suggestedEmail: 'mailcow',
        suggestedDeployment: 'self-host-vps',
      };

    case 'TR':
      return {
        regional: {
          region: 'TR',
          currency: 'TRY',
          languages: ['tr', 'en'],
          defaultLanguage: 'tr',
          i18nLibrary: 'next-intl',
        },
        suggestedPayment: 'iyzico',
        suggestedEmail: 'mailcow',
        suggestedDeployment: 'self-host-vps',
      };

    case 'US':
      return {
        regional: {
          region: 'US',
          currency: 'USD',
          languages: ['en'],
          defaultLanguage: 'en',
          i18nLibrary: 'none',
        },
        suggestedPayment: 'stripe',
        suggestedEmail: 'resend',
        suggestedDeployment: 'vercel',
      };

    case 'EU':
      return {
        regional: {
          region: 'EU',
          currency: 'EUR',
          languages: ['en'],
          defaultLanguage: 'en',
          // Single language → no i18n library; adding languages in Phase 5 enables next-intl
          i18nLibrary: 'none',
        },
        suggestedPayment: 'stripe',
        suggestedEmail: 'resend',
        suggestedDeployment: 'vercel',
      };

    case 'global':
    case 'other':
      return {
        regional: {
          region,
          currency: 'USD',
          languages: ['en'],
          defaultLanguage: 'en',
          i18nLibrary: 'none',
        },
        suggestedPayment: 'paddle',
        suggestedEmail: 'resend',
        suggestedDeployment: 'vercel',
      };
  }
}

// Re-export currency type for convenience
export type { Region, Currency };
