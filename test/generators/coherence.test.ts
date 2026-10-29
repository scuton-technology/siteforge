import { describe, expect, it } from 'vitest';
import {
  COHERENCE_KEYS,
  getStyleDefaults,
  isCompatible,
  resolveCoherence,
} from '../../src/generators/coherence.js';
import {
  BACKGROUND_STYLES,
  BORDER_RADIUS_STYLES,
  BUTTON_STYLES,
  COMPONENT_STYLES,
  DESIGN_STYLES,
  SHADOW_STYLES,
} from '../../src/types/config.js';
import { baseConfig } from '../helpers/config.js';

const design = baseConfig().design;

describe('resolveCoherence', () => {
  it('leaves a coherent design untouched and emits no warnings', () => {
    const result = resolveCoherence(design);

    expect(result.warnings).toEqual([]);
    expect(result.design).toEqual(design);
  });

  it('overrides every sub-choice that contradicts neo-brutalist', () => {
    const input = {
      ...design,
      style: 'neo-brutalist' as const,
      componentStyle: 'glass' as const,
      buttonStyle: 'glass' as const,
      background: 'mesh-gradient' as const,
      shadow: 'soft' as const,
      borderRadius: 'pill' as const,
    };

    const result = resolveCoherence(input);

    expect(result.design).toMatchObject({
      componentStyle: 'outlined',
      buttonStyle: 'neo-brutalist',
      background: 'solid',
      shadow: 'hard',
      borderRadius: 'sharp',
    });
    expect(result.warnings).toHaveLength(5);
    expect(result.warnings[0]).toContain('"glass" conflicts with "neo-brutalist"');
  });

  it('only overrides the conflicting fields', () => {
    const result = resolveCoherence({
      ...design,
      style: 'glassmorphism',
      componentStyle: 'glass',
      buttonStyle: 'glass',
      background: 'mesh-gradient',
      shadow: 'soft',
      borderRadius: 'sharp',
    });

    expect(result.warnings).toHaveLength(1);
    expect(result.design.borderRadius).toBe('rounded');
    expect(result.design.background).toBe('mesh-gradient');
  });

  it('accepts any combination for the custom style', () => {
    const result = resolveCoherence({
      ...design,
      style: 'custom',
      componentStyle: 'glass',
      buttonStyle: 'neo-brutalist',
      background: 'noise',
      shadow: 'neon',
      borderRadius: 'sharp',
    });

    expect(result.warnings).toEqual([]);
  });

  it('does not mutate its input', () => {
    const input = { ...design, style: 'neo-brutalist' as const, shadow: 'soft' as const };
    const snapshot = structuredClone(input);

    resolveCoherence(input);

    expect(input).toEqual(snapshot);
  });
});

describe('getStyleDefaults / isCompatible', () => {
  it.each(DESIGN_STYLES)('%s fallbacks are compatible with the style itself', (style) => {
    const defaults = getStyleDefaults(style);

    for (const key of COHERENCE_KEYS) {
      expect(isCompatible(style, key, defaults[key])).toBe(true);
    }
    expect(resolveCoherence({ ...design, style, ...defaults }).warnings).toEqual([]);
  });

  it('reports incompatible values', () => {
    expect(isCompatible('neo-brutalist', 'shadow', 'soft')).toBe(false);
    expect(isCompatible('neo-brutalist', 'shadow', 'hard')).toBe(true);
  });

  it('custom accepts every enum value', () => {
    const all = {
      componentStyle: COMPONENT_STYLES,
      buttonStyle: BUTTON_STYLES,
      background: BACKGROUND_STYLES,
      shadow: SHADOW_STYLES,
      borderRadius: BORDER_RADIUS_STYLES,
    } as const;

    for (const key of COHERENCE_KEYS) {
      for (const value of all[key]) {
        expect(isCompatible('custom', key, value)).toBe(true);
      }
    }
  });
});
