import { describe, expect, it } from 'vitest';
import { PRESET_NAMES, listPresets, loadPreset } from '../../src/utils/presets.js';
import { buildDesignDefaults, resolveDefaults } from '../../src/questions/defaults.js';
import { parseSiteforgeConfig } from '../../src/utils/config-schema.js';
import { REGIONS, type SiteforgeConfig } from '../../src/types/config.js';

describe('presets', () => {
  it('lists the five documented presets', () => {
    expect(listPresets()).toEqual([
      'saas-az',
      'saas-global',
      'portfolio-minimal',
      'blog-mdx',
      'landing-basic',
    ]);
  });

  it('returns null for an unknown preset', () => {
    expect(loadPreset('saas-mars')).toBeNull();
  });

  it('returns a fresh copy each time', () => {
    const first = loadPreset('saas-az');
    first?.regional?.languages?.push('ru');

    expect(loadPreset('saas-az')?.regional?.languages).toEqual(['az', 'tr', 'en']);
  });

  it('saas-az pins the Azerbaijani SaaS stack regardless of the machine region', () => {
    for (const detectedRegion of REGIONS) {
      const d = resolveDefaults({ detectedRegion, preset: loadPreset('saas-az'), brainstorm: null });

      expect(d.productType).toBe('saas');
      expect(d.regional).toMatchObject({ region: 'AZ', currency: 'AZN', defaultLanguage: 'az' });
      expect(d.payment).toMatchObject({ enabled: true, provider: 'paddle' });
      expect(d.email.provider).toBe('mailcow');
      expect(d.deployment.target).toBe('self-host-vps');
    }
  });

  it('portfolio-minimal is a portfolio without payments or auth', () => {
    const d = resolveDefaults({ detectedRegion: 'US', preset: loadPreset('portfolio-minimal'), brainstorm: null });

    expect(d.productType).toBe('portfolio');
    expect(d.payment.enabled).toBe(false);
    expect(d.auth.enabled).toBe(false);
    expect(buildDesignDefaults(d.design).style).toBe('minimalist-modern');
    expect(buildDesignDefaults(d.design).animation).toBe('subtle');
  });

  it('blog-mdx is a blog backed by MDX', () => {
    const d = resolveDefaults({ detectedRegion: 'US', preset: loadPreset('blog-mdx'), brainstorm: null });

    expect(d.productType).toBe('blog');
    expect(d.cms.provider).toBe('mdx');
    expect(d.sections).toContain('blog-preview');
  });

  it.each(PRESET_NAMES)('%s resolves to a schema-valid config', (name) => {
    const d = resolveDefaults({ detectedRegion: 'EU', preset: loadPreset(name), brainstorm: null });
    const config: SiteforgeConfig = {
      version: '0.1.2',
      createdAt: '2026-04-14T12:00:00.000Z',
      projectName: name,
      productType: d.productType,
      regional: d.regional,
      payment: d.payment,
      auth: d.auth,
      database: d.database,
      cms: d.cms,
      email: d.email,
      seo: d.seo,
      deployment: d.deployment,
      design: buildDesignDefaults(d.design),
      sections: d.sections,
      stack: { ...d.stack, framework: d.framework },
    };

    expect(parseSiteforgeConfig(config).success).toBe(true);
  });
});
