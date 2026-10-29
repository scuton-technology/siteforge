import { describe, expect, it } from 'vitest';
import {
  ANIMATION_TOKENS,
  BACKGROUND_TOKENS,
  BUTTON_TOKENS,
  COMPONENT_CARD_TOKENS,
  HERO_LAYOUT_TOKENS,
  ICON_TOKENS,
  RADIUS_TOKENS,
  SHADOW_TOKENS,
  SPACING_TOKENS,
  STYLE_META,
  TYPE_SCALE_TOKENS,
  TYPOGRAPHY_TOKENS,
  getCardClasses,
  resolveDesignTokens,
} from '../../src/generators/design-tokens.js';
import {
  ANIMATION_LEVELS,
  BACKGROUND_STYLES,
  BORDER_RADIUS_STYLES,
  BUTTON_STYLES,
  COMPONENT_STYLES,
  DESIGN_STYLES,
  HERO_LAYOUTS,
  ICON_STYLES,
  LAYOUT_DENSITIES,
  SHADOW_STYLES,
  TYPE_SCALES,
  TYPOGRAPHY_STYLES,
} from '../../src/types/config.js';
import { baseConfig } from '../helpers/config.js';

describe('design token maps', () => {
  const cases: Array<[string, readonly string[], Record<string, unknown>]> = [
    ['radius', BORDER_RADIUS_STYLES, RADIUS_TOKENS],
    ['shadow', SHADOW_STYLES, SHADOW_TOKENS],
    ['spacing', LAYOUT_DENSITIES, SPACING_TOKENS],
    ['background', BACKGROUND_STYLES, BACKGROUND_TOKENS],
    ['typography', TYPOGRAPHY_STYLES, TYPOGRAPHY_TOKENS],
    ['type scale', TYPE_SCALES, TYPE_SCALE_TOKENS],
    ['button', BUTTON_STYLES, BUTTON_TOKENS],
    ['card', COMPONENT_STYLES, COMPONENT_CARD_TOKENS],
    ['animation', ANIMATION_LEVELS, ANIMATION_TOKENS],
    ['hero layout', HERO_LAYOUTS, HERO_LAYOUT_TOKENS],
    ['icon', ICON_STYLES, ICON_TOKENS],
    ['style meta', DESIGN_STYLES, STYLE_META],
  ];

  it.each(cases)('%s map has exactly one entry per enum value', (_name, values, map) => {
    expect(Object.keys(map).sort()).toEqual([...values].sort());
  });
});

describe('getCardClasses', () => {
  it('swaps the card radius for the chosen radius token', () => {
    const classes = getCardClasses('outlined', 'sharp');

    expect(classes).toContain('rounded-none');
    expect(classes).not.toContain('rounded-xl');
    expect(classes).toContain('border-zinc-200');
  });

  it('uses the medium radius of the pill scale', () => {
    expect(getCardClasses('flat', 'pill')).toBe('bg-white dark:bg-zinc-900 p-6 rounded-full');
  });
});

describe('resolveDesignTokens', () => {
  it('maps each design choice to its concrete token', () => {
    const design = {
      ...baseConfig().design,
      style: 'neo-brutalist' as const,
      layoutDensity: 'dense' as const,
      borderRadius: 'sharp' as const,
      shadow: 'hard' as const,
      buttonStyle: 'neo-brutalist' as const,
      animation: 'showcase' as const,
      iconStyle: 'duotone' as const,
    };

    const tokens = resolveDesignTokens(design);

    expect(tokens.style.tagline).toContain('Gumroad');
    expect(tokens.spacing.sectionPadding).toBe('py-8 md:py-12');
    expect(tokens.radius.medium).toBe('rounded-none');
    expect(tokens.shadow.base).toBe('shadow-[4px_4px_0_0_rgba(0,0,0,1)]');
    expect(tokens.button.base).toContain('border-2 border-black');
    expect(tokens.animation.packages).toEqual(['framer-motion', 'gsap', 'lenis']);
    expect(tokens.icon.npmPackage).toBe('@phosphor-icons/react');
    expect(tokens.card).toContain('rounded-none');
  });
});
