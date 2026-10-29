import { describe, expect, it } from 'vitest';
import { parseBrainstorm, parseSiteforgeConfig } from '../../src/utils/config-schema.js';
import { baseConfig, makeConfig } from '../helpers/config.js';
import { makeBrainstorm } from '../helpers/brainstorm.js';

describe('parseSiteforgeConfig', () => {
  it('accepts a complete config', () => {
    const config = makeConfig({ brainstorm: makeBrainstorm() });

    const result = parseSiteforgeConfig(JSON.parse(JSON.stringify(config)));

    expect(result).toEqual({ success: true, data: config });
  });

  it('rejects non-objects', () => {
    expect(parseSiteforgeConfig(null).success).toBe(false);
    expect(parseSiteforgeConfig('config').success).toBe(false);
  });

  it('reports the path of an invalid enum value', () => {
    const config = { ...baseConfig(), design: { ...baseConfig().design, style: 'vaporwave' } };

    const result = parseSiteforgeConfig(config);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.join('\n')).toContain('design.style');
  });

  it('reports a missing slice', () => {
    const { payment: _payment, ...rest } = baseConfig();

    const result = parseSiteforgeConfig(rest);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.join('\n')).toContain('payment');
  });

  it('rejects a malformed primary color', () => {
    const result = parseSiteforgeConfig(makeConfig({ design: { primaryColor: 'blue' } }));

    expect(result.success).toBe(false);
  });

  it('rejects a default language that is not one of the languages', () => {
    const result = parseSiteforgeConfig(
      makeConfig({ regional: { languages: ['en'], defaultLanguage: 'az' } })
    );

    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.join('\n')).toContain('regional.defaultLanguage');
  });

  it('rejects an empty section list', () => {
    expect(parseSiteforgeConfig(makeConfig({ sections: [] })).success).toBe(false);
  });
});

describe('parseBrainstorm', () => {
  it('accepts a schema-conformant brainstorm', () => {
    const brainstorm = makeBrainstorm();

    expect(parseBrainstorm(brainstorm)).toEqual({ success: true, data: brainstorm });
  });

  it('tolerates a missing suggestedDefaults block', () => {
    const { suggestedDefaults: _s, ...rest } = makeBrainstorm();

    expect(parseBrainstorm(rest).success).toBe(true);
  });

  it('rejects unknown enum values inside suggestedDefaults', () => {
    const brainstorm = makeBrainstorm({ suggestedDefaults: { payment: 'paypal' as never } });

    const result = parseBrainstorm(brainstorm);

    expect(result.success).toBe(false);
    if (!result.success) expect(result.errors.join('\n')).toContain('suggestedDefaults.payment');
  });

  it('rejects more than three moods', () => {
    const result = parseBrainstorm(
      makeBrainstorm({ suggestedDefaults: { mood: ['bold', 'calm', 'warm', 'modern'] } })
    );

    expect(result.success).toBe(false);
  });

  it('requires the core product fields', () => {
    const result = parseBrainstorm({ version: '1.0', productName: 'X' });

    expect(result.success).toBe(false);
    if (!result.success) {
      const errors = result.errors.join('\n');
      expect(errors).toContain('productType');
      expect(errors).toContain('differentiators');
    }
  });
});
