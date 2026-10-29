/**
 * Style Coherence Resolver
 *
 * Detects and auto-corrects conflicts between the high-level design style
 * and individual sub-choices (component style, background, shadow, etc.).
 *
 * Example: If user picks `neo-brutalist` but also picks `glass` component
 * style and `mesh-gradient` background, these are contradictory — the
 * resolver overrides them with brutalist-compatible choices and emits
 * warnings that appear in the generated CLAUDE.md.
 *
 * Philosophy: The design STYLE is the authoritative choice. Everything
 * else bends to match it, because users often click through sub-questions
 * without thinking about how they compose.
 */

import type {
  DesignConfig,
  DesignStyle,
  ComponentStyle,
  ButtonStyle,
  BackgroundStyle,
  ShadowStyle,
  BorderRadiusStyle,
} from '../types/config.js';

export interface CoherenceResult {
  design: DesignConfig;
  warnings: string[];
}

/**
 * Per-style compatibility rules.
 * Each style declares what component/button/background/shadow/radius
 * choices it considers compatible. Incompatible choices get overridden.
 */
interface StyleRules {
  componentStyle: ComponentStyle[];
  buttonStyle: ButtonStyle[];
  background: BackgroundStyle[];
  shadow: ShadowStyle[];
  borderRadius: BorderRadiusStyle[];
  /** Fallbacks used when user choice is incompatible */
  defaults: {
    componentStyle: ComponentStyle;
    buttonStyle: ButtonStyle;
    background: BackgroundStyle;
    shadow: ShadowStyle;
    borderRadius: BorderRadiusStyle;
  };
}

const STYLE_RULES: Record<DesignStyle, StyleRules> = {
  'neo-brutalist': {
    componentStyle: ['flat', 'outlined', 'raised'],
    buttonStyle: ['neo-brutalist', 'solid-rounded', 'outlined'],
    background: ['solid', 'grid', 'noise'],
    shadow: ['hard', 'none'],
    borderRadius: ['sharp', 'subtle'],
    defaults: {
      componentStyle: 'outlined',
      buttonStyle: 'neo-brutalist',
      background: 'solid',
      shadow: 'hard',
      borderRadius: 'sharp',
    },
  },
  glassmorphism: {
    componentStyle: ['glass', 'soft-filled'],
    buttonStyle: ['glass', 'gradient-fill', 'solid-rounded'],
    background: ['mesh-gradient', 'animated', 'subtle-gradient'],
    shadow: ['soft', 'neon', 'layered'],
    borderRadius: ['rounded', 'pill'],
    defaults: {
      componentStyle: 'glass',
      buttonStyle: 'glass',
      background: 'mesh-gradient',
      shadow: 'soft',
      borderRadius: 'rounded',
    },
  },
  'minimalist-modern': {
    componentStyle: ['flat', 'outlined', 'soft-filled'],
    buttonStyle: ['solid-rounded', 'solid-pill', 'outlined'],
    background: ['solid', 'subtle-gradient', 'grid'],
    shadow: ['soft', 'none', 'layered'],
    borderRadius: ['rounded', 'subtle'],
    defaults: {
      componentStyle: 'flat',
      buttonStyle: 'solid-rounded',
      background: 'solid',
      shadow: 'soft',
      borderRadius: 'rounded',
    },
  },
  'bold-editorial': {
    componentStyle: ['flat', 'outlined'],
    buttonStyle: ['solid-rounded', 'outlined', 'solid-pill'],
    background: ['solid', 'subtle-gradient'],
    shadow: ['none', 'layered'],
    borderRadius: ['subtle', 'sharp'],
    defaults: {
      componentStyle: 'flat',
      buttonStyle: 'outlined',
      background: 'solid',
      shadow: 'none',
      borderRadius: 'subtle',
    },
  },
  'bento-grid': {
    componentStyle: ['soft-filled', 'gradient', 'raised'],
    buttonStyle: ['solid-rounded', 'solid-pill'],
    background: ['solid', 'subtle-gradient'],
    shadow: ['soft', 'layered'],
    borderRadius: ['rounded', 'pill'],
    defaults: {
      componentStyle: 'soft-filled',
      buttonStyle: 'solid-rounded',
      background: 'solid',
      shadow: 'soft',
      borderRadius: 'rounded',
    },
  },
  retro: {
    componentStyle: ['gradient', 'raised', 'outlined'],
    buttonStyle: ['gradient-fill', 'solid-pill', 'neo-brutalist'],
    background: ['mesh-gradient', 'grid', 'animated'],
    shadow: ['hard', 'neon', 'layered'],
    borderRadius: ['subtle', 'sharp', 'rounded'],
    defaults: {
      componentStyle: 'gradient',
      buttonStyle: 'gradient-fill',
      background: 'grid',
      shadow: 'neon',
      borderRadius: 'subtle',
    },
  },
  cyberpunk: {
    componentStyle: ['outlined', 'flat', 'glass'],
    buttonStyle: ['outlined', 'glass', 'neo-brutalist'],
    background: ['solid', 'grid', 'animated', 'noise'],
    shadow: ['neon', 'none'],
    borderRadius: ['sharp', 'subtle'],
    defaults: {
      componentStyle: 'outlined',
      buttonStyle: 'outlined',
      background: 'grid',
      shadow: 'neon',
      borderRadius: 'sharp',
    },
  },
  organic: {
    componentStyle: ['soft-filled', 'flat'],
    buttonStyle: ['solid-pill', 'solid-rounded'],
    background: ['subtle-gradient', 'mesh-gradient', 'noise'],
    shadow: ['soft', 'layered'],
    borderRadius: ['pill', 'rounded'],
    defaults: {
      componentStyle: 'soft-filled',
      buttonStyle: 'solid-pill',
      background: 'subtle-gradient',
      shadow: 'soft',
      borderRadius: 'pill',
    },
  },
  corporate: {
    componentStyle: ['flat', 'outlined', 'soft-filled'],
    buttonStyle: ['solid-rounded', 'outlined'],
    background: ['solid', 'subtle-gradient'],
    shadow: ['soft', 'none'],
    borderRadius: ['subtle', 'rounded'],
    defaults: {
      componentStyle: 'flat',
      buttonStyle: 'solid-rounded',
      background: 'solid',
      shadow: 'soft',
      borderRadius: 'subtle',
    },
  },
  playful: {
    componentStyle: ['soft-filled', 'raised', 'gradient'],
    buttonStyle: ['solid-pill', 'gradient-fill', 'neo-brutalist'],
    background: ['mesh-gradient', 'animated', 'subtle-gradient'],
    shadow: ['soft', 'hard', 'layered'],
    borderRadius: ['pill', 'rounded'],
    defaults: {
      componentStyle: 'soft-filled',
      buttonStyle: 'solid-pill',
      background: 'mesh-gradient',
      shadow: 'soft',
      borderRadius: 'pill',
    },
  },
  luxury: {
    componentStyle: ['flat', 'outlined'],
    buttonStyle: ['outlined', 'solid-rounded'],
    background: ['solid', 'subtle-gradient', 'noise'],
    shadow: ['none', 'layered'],
    borderRadius: ['subtle', 'sharp'],
    defaults: {
      componentStyle: 'flat',
      buttonStyle: 'outlined',
      background: 'solid',
      shadow: 'layered',
      borderRadius: 'subtle',
    },
  },
  custom: {
    // Custom: accept anything, no overrides
    componentStyle: ['flat', 'outlined', 'soft-filled', 'glass', 'gradient', 'raised'],
    buttonStyle: ['solid-pill', 'solid-rounded', 'outlined', 'gradient-fill', 'glass', 'neo-brutalist'],
    background: ['solid', 'subtle-gradient', 'mesh-gradient', 'animated', 'grid', 'noise'],
    shadow: ['none', 'soft', 'hard', 'neon', 'layered'],
    borderRadius: ['sharp', 'subtle', 'rounded', 'pill'],
    defaults: {
      componentStyle: 'flat',
      buttonStyle: 'solid-rounded',
      background: 'solid',
      shadow: 'soft',
      borderRadius: 'rounded',
    },
  },
};

/** Sub-choices governed by the coherence rules */
export type CoherenceKey =
  | 'componentStyle'
  | 'buttonStyle'
  | 'background'
  | 'shadow'
  | 'borderRadius';

export const COHERENCE_KEYS: readonly CoherenceKey[] = [
  'componentStyle',
  'buttonStyle',
  'background',
  'shadow',
  'borderRadius',
];

/** The sub-choices governed by the coherence rules */
export type CoherentChoices = Pick<DesignConfig, CoherenceKey>;

/** The fallback sub-choices for a style (always coherent with it) */
export function getStyleDefaults(style: DesignStyle): CoherentChoices {
  return { ...STYLE_RULES[style].defaults };
}

/** Whether `value` is an acceptable `key` sub-choice for `style` */
export function isCompatible<K extends CoherenceKey>(
  style: DesignStyle,
  key: K,
  value: CoherentChoices[K]
): boolean {
  const allowed: readonly string[] = STYLE_RULES[style][key];
  return allowed.includes(value);
}

/**
 * Resolves coherence between high-level style and sub-choices.
 * Returns the corrected DesignConfig plus warnings that will be
 * embedded in CLAUDE.md so Claude Code knows what was overridden.
 */
export function resolveCoherence(design: DesignConfig): CoherenceResult {
  const warnings: string[] = [];
  const rules = STYLE_RULES[design.style];
  const corrected: DesignConfig = { ...design };

  // Check each sub-choice against the rules
  if (!rules.componentStyle.includes(design.componentStyle)) {
    warnings.push(
      `Component style "${design.componentStyle}" conflicts with "${design.style}" style. Overriding to "${rules.defaults.componentStyle}".`
    );
    corrected.componentStyle = rules.defaults.componentStyle;
  }

  if (!rules.buttonStyle.includes(design.buttonStyle)) {
    warnings.push(
      `Button style "${design.buttonStyle}" conflicts with "${design.style}" style. Overriding to "${rules.defaults.buttonStyle}".`
    );
    corrected.buttonStyle = rules.defaults.buttonStyle;
  }

  if (!rules.background.includes(design.background)) {
    warnings.push(
      `Background "${design.background}" conflicts with "${design.style}" style. Overriding to "${rules.defaults.background}".`
    );
    corrected.background = rules.defaults.background;
  }

  if (!rules.shadow.includes(design.shadow)) {
    warnings.push(
      `Shadow style "${design.shadow}" conflicts with "${design.style}" style. Overriding to "${rules.defaults.shadow}".`
    );
    corrected.shadow = rules.defaults.shadow;
  }

  if (!rules.borderRadius.includes(design.borderRadius)) {
    warnings.push(
      `Border radius "${design.borderRadius}" conflicts with "${design.style}" style. Overriding to "${rules.defaults.borderRadius}".`
    );
    corrected.borderRadius = rules.defaults.borderRadius;
  }

  return { design: corrected, warnings };
}
