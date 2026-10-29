import { describe, expect, it } from 'vitest';
import {
  detectRegion,
  detectRegionalDefaults,
  getRegionalDefaults,
} from '../../src/utils/regional-defaults.js';
import { REGIONS } from '../../src/types/config.js';

describe('detectRegion', () => {
  it.each([
    ['Asia/Baku', 'AZ'],
    ['Asia/Istanbul', 'TR'],
    ['Europe/Istanbul', 'TR'],
    ['America/New_York', 'US'],
    ['America/Los_Angeles', 'US'],
    ['Europe/Berlin', 'EU'],
    ['Europe/London', 'EU'],
    ['Europe/Warsaw', 'EU'],
    ['Asia/Tokyo', 'global'],
    ['UTC', 'global'],
    ['', 'global'],
  ] as const)('%s → %s', (timeZone, region) => {
    expect(detectRegion(timeZone)).toBe(region);
  });

  it('falls back to the system timezone when none is injected', () => {
    expect(REGIONS).toContain(detectRegion());
  });
});

describe('getRegionalDefaults', () => {
  // Mirrors the "Smart regional defaults" table in the README
  it.each([
    ['AZ', 'paddle', 'AZN', ['az', 'tr', 'en'], 'mailcow', 'self-host-vps'],
    ['TR', 'iyzico', 'TRY', ['tr', 'en'], 'mailcow', 'self-host-vps'],
    ['US', 'stripe', 'USD', ['en'], 'resend', 'vercel'],
    ['EU', 'stripe', 'EUR', ['en'], 'resend', 'vercel'],
    ['global', 'paddle', 'USD', ['en'], 'resend', 'vercel'],
  ] as const)('%s', (region, payment, currency, languages, email, deployment) => {
    const defaults = getRegionalDefaults(region);

    expect(defaults.regional.region).toBe(region);
    expect(defaults.regional.currency).toBe(currency);
    expect(defaults.regional.languages).toEqual(languages);
    expect(defaults.regional.defaultLanguage).toBe(languages[0]);
    expect(defaults.regional.i18nLibrary).toBe(languages.length > 1 ? 'next-intl' : 'none');
    expect(defaults.suggestedPayment).toBe(payment);
    expect(defaults.suggestedEmail).toBe(email);
    expect(defaults.suggestedDeployment).toBe(deployment);
  });

  it('keeps the "other" region but uses global defaults', () => {
    const defaults = getRegionalDefaults('other');

    expect(defaults.regional.region).toBe('other');
    expect(defaults.regional.currency).toBe('USD');
    expect(defaults.suggestedPayment).toBe('paddle');
  });

  it('returns a fresh object on every call', () => {
    const first = getRegionalDefaults('AZ');
    first.regional.languages.push('ru');

    expect(getRegionalDefaults('AZ').regional.languages).toEqual(['az', 'tr', 'en']);
  });
});

describe('detectRegionalDefaults', () => {
  it('combines detection and defaults for an injected timezone', () => {
    expect(detectRegionalDefaults('Asia/Baku').regional.region).toBe('AZ');
    expect(detectRegionalDefaults('Europe/Istanbul').suggestedPayment).toBe('iyzico');
  });
});
