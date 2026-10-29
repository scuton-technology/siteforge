import { describe, expect, it } from 'vitest';
import {
  BASE_DESIGN,
  brainstormLayer,
  buildDesignDefaults,
  resolveDefaults,
} from '../../src/questions/defaults.js';
import { loadPreset } from '../../src/utils/presets.js';
import { makeBrainstorm } from '../helpers/brainstorm.js';
import type { DefaultsLayer } from '../../src/types/config.js';

const none = { preset: null, brainstorm: null } as const;

describe('resolveDefaults — baseline (regional defaults only)', () => {
  it('derives a SaaS setup from the detected AZ region', () => {
    const d = resolveDefaults({ ...none, detectedRegion: 'AZ' });

    expect(d.productType).toBe('saas');
    expect(d.framework).toBe('nextjs');
    expect(d.regional).toEqual({
      region: 'AZ',
      currency: 'AZN',
      languages: ['az', 'tr', 'en'],
      defaultLanguage: 'az',
      i18nLibrary: 'next-intl',
    });
    expect(d.payment).toEqual({
      enabled: true,
      provider: 'paddle',
      models: ['subscription'],
      generateWebhook: true,
      generateInvoice: false,
    });
    expect(d.email.provider).toBe('mailcow');
    expect(d.deployment).toMatchObject({ target: 'self-host-vps', generateDockerfile: true });
    expect(d.seo.legalPages).toEqual(['privacy', 'terms', 'cookies', 'refund']);
    expect(d.sections).toContain('pricing');
    expect(d.cms.provider).toBe('hardcoded');
    expect(d.auth).toEqual({ enabled: false, provider: 'none', methods: [] });
    expect(d.database.provider).toBe('none');
    expect(d.suggestions).toEqual({ payment: 'paddle', email: 'mailcow' });
  });

  it('turns payments off for a portfolio and keeps legal pages minimal', () => {
    const d = resolveDefaults({ ...none, detectedRegion: 'US', answers: { productType: 'portfolio' } });

    expect(d.payment).toEqual({
      enabled: false,
      provider: 'none',
      models: ['none'],
      generateWebhook: false,
      generateInvoice: false,
    });
    expect(d.seo.legalPages).toEqual(['privacy', 'terms', 'cookies']);
    expect(d.sections).not.toContain('pricing');
    expect(d.suggestions.payment).toBe('stripe');
  });

  it('uses MDX for blogs and enables auth + database for dashboards', () => {
    const blog = resolveDefaults({ ...none, detectedRegion: 'US', answers: { productType: 'blog' } });
    const dashboard = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      answers: { productType: 'dashboard' },
    });

    expect(blog.cms.provider).toBe('mdx');
    expect(blog.sections).toContain('blog-preview');
    expect(dashboard.auth).toEqual({ enabled: true, provider: 'nextauth', methods: ['email-password'] });
    expect(dashboard.database.provider).toBe('postgres-prisma');
  });

  it('adds KVKK for Turkey and GDPR for the EU', () => {
    const tr = resolveDefaults({ ...none, detectedRegion: 'TR' });
    const eu = resolveDefaults({ ...none, detectedRegion: 'EU' });

    expect(tr.seo.legalPages).toContain('kvkk');
    expect(tr.seo.legalPages).not.toContain('gdpr');
    expect(eu.seo.legalPages).toContain('gdpr');
  });
});

describe('resolveDefaults — cascade precedence', () => {
  it('preset beats regional defaults', () => {
    const d = resolveDefaults({ ...none, detectedRegion: 'AZ', preset: loadPreset('saas-global') });

    expect(d.regional.region).toBe('global');
    expect(d.payment.provider).toBe('stripe');
    expect(d.email.provider).toBe('resend');
    expect(d.deployment).toMatchObject({ target: 'vercel', generateDockerfile: false });
  });

  it('brainstorm suggestedDefaults beat the preset', () => {
    const d = resolveDefaults({
      detectedRegion: 'US',
      preset: loadPreset('saas-az'),
      brainstorm: makeBrainstorm(),
    });

    expect(d.payment.provider).toBe('stripe');
    expect(d.regional.languages).toEqual(['az', 'en']);
    expect(d.sections).toEqual(['navigation', 'hero', 'features', 'pricing', 'footer']);
    expect(d.design).toMatchObject({ style: 'neo-brutalist', primaryColor: '#ff5500' });
    // Preset values the brainstorm does not mention survive
    expect(d.email.provider).toBe('mailcow');
  });

  it('user answers beat brainstorm and preset', () => {
    const d = resolveDefaults({
      detectedRegion: 'US',
      preset: null,
      brainstorm: makeBrainstorm({ suggestedDefaults: {} }),
      answers: { productType: 'blog' },
    });

    expect(d.productType).toBe('blog');
    expect(d.cms.provider).toBe('mdx');
  });

  it('re-derives region-specific suggestions from the answered region', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      answers: {
        regional: {
          region: 'TR',
          currency: 'TRY',
          languages: ['tr'],
          defaultLanguage: 'tr',
          i18nLibrary: 'none',
        },
      },
    });

    expect(d.regional.region).toBe('TR');
    expect(d.payment.provider).toBe('iyzico');
    expect(d.email.provider).toBe('mailcow');
    expect(d.seo.legalPages).toContain('kvkk');
  });

  it('derives legal pages from the answered payment', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      answers: {
        payment: {
          enabled: false,
          provider: 'none',
          models: ['none'],
          generateWebhook: false,
          generateInvoice: false,
        },
      },
    });

    expect(d.seo.legalPages).not.toContain('refund');
  });

  it('takes regional languages from the brainstorm region when the brainstorm omits them', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'AZ',
      brainstorm: makeBrainstorm({ suggestedDefaults: { region: 'TR' } }),
    });

    expect(d.regional).toMatchObject({ region: 'TR', currency: 'TRY', languages: ['tr', 'en'] });
    expect(d.payment.provider).toBe('iyzico');
  });

  it('does not mutate the preset layer', () => {
    const preset = loadPreset('saas-az');
    const snapshot = structuredClone(preset);

    const d = resolveDefaults({ ...none, detectedRegion: 'US', preset });
    d.regional.languages.push('ru');

    expect(preset).toEqual(snapshot);
  });
});

describe('resolveDefaults — normalisation', () => {
  it('keeps the default language inside the language list and picks the i18n library', () => {
    const preset: DefaultsLayer = { regional: { languages: ['en', 'de'], defaultLanguage: 'fr' } };

    const d = resolveDefaults({ ...none, detectedRegion: 'US', preset });

    expect(d.regional.defaultLanguage).toBe('en');
    expect(d.regional.i18nLibrary).toBe('next-intl');
  });

  it('a free brainstorm product disables payments', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      brainstorm: makeBrainstorm({ pricingModel: 'free', suggestedDefaults: {} }),
    });

    expect(d.payment.enabled).toBe(false);
    expect(d.payment.provider).toBe('none');
  });

  it('a suggested provider enables payments with a usable model', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      answers: { productType: 'portfolio' },
      brainstorm: makeBrainstorm({
        productType: 'portfolio',
        pricingModel: 'one-time',
        suggestedDefaults: { payment: 'lemonsqueezy' },
      }),
    });

    expect(d.payment).toMatchObject({
      enabled: true,
      provider: 'lemonsqueezy',
      models: ['one-time'],
      generateWebhook: true,
    });
  });

  it('a suggested auth provider enables auth and a matching database', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      brainstorm: makeBrainstorm({ suggestedDefaults: { auth: 'supabase' } }),
    });

    expect(d.auth).toEqual({ enabled: true, provider: 'supabase', methods: ['email-password'] });
    expect(d.database.provider).toBe('supabase');
  });

  it('a suggested email provider of none clears the template engine', () => {
    const d = resolveDefaults({
      ...none,
      detectedRegion: 'US',
      brainstorm: makeBrainstorm({ suggestedDefaults: { email: 'none' } }),
    });

    expect(d.email).toEqual({ provider: 'none', templateEngine: 'none', formSystem: 'react-hook-form-zod' });
  });
});

describe('brainstormLayer', () => {
  it('maps schema field names onto the config shape', () => {
    const layer = brainstormLayer(
      makeBrainstorm({ suggestedDefaults: { shadowStyle: 'hard', deployment: 'railway', cms: 'sanity' } })
    );

    expect(layer.design).toEqual({ shadow: 'hard' });
    expect(layer.deployment).toEqual({ target: 'railway' });
    expect(layer.cms).toEqual({ provider: 'sanity' });
    expect(layer.productType).toBe('saas');
  });

  it('never contains undefined values', () => {
    const layer = brainstormLayer(makeBrainstorm({ suggestedDefaults: {} }));

    expect(JSON.stringify(layer)).toBe(JSON.stringify(structuredClone(layer)));
    for (const slice of Object.values(layer) as unknown[]) {
      if (slice !== null && typeof slice === 'object' && !Array.isArray(slice)) {
        expect(Object.values(slice as Record<string, unknown>)).not.toContain(undefined);
      }
    }
  });
});

describe('buildDesignDefaults', () => {
  it('returns the base design for empty hints', () => {
    expect(buildDesignDefaults({})).toEqual(BASE_DESIGN);
  });

  it('picks sub-choices that are coherent with a hinted style', () => {
    const design = buildDesignDefaults({ style: 'neo-brutalist' });

    expect(design).toMatchObject({
      style: 'neo-brutalist',
      componentStyle: 'outlined',
      buttonStyle: 'neo-brutalist',
      background: 'solid',
      shadow: 'hard',
      borderRadius: 'sharp',
    });
  });

  it('keeps an explicit sub-choice that fits the style and replaces one that does not', () => {
    const design = buildDesignDefaults({ style: 'neo-brutalist', shadow: 'none', background: 'mesh-gradient' });

    expect(design.shadow).toBe('none');
    expect(design.background).toBe('solid');
  });

  it('derives the icon library from the icon style', () => {
    expect(buildDesignDefaults({ iconStyle: 'solid' }).iconLibrary).toBe('heroicons');
    expect(buildDesignDefaults({ iconStyle: 'duotone' }).iconLibrary).toBe('phosphor');
    expect(buildDesignDefaults({ iconStyle: '3d' }).iconLibrary).toBe('none');
  });

  it('drops a secondary color outside dual-tone mode', () => {
    expect(buildDesignDefaults({ secondaryColor: '#000000' }).secondaryColor).toBeUndefined();
    expect(
      buildDesignDefaults({ paletteMode: 'dual-tone', secondaryColor: '#000000' }).secondaryColor
    ).toBe('#000000');
  });
});
