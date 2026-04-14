/**
 * Known Compatible Dependency Bundles
 *
 * When CLAUDE.md recommends libraries, it must specify exact version pins
 * that are known to work together. Otherwise Claude Code (or any developer)
 * will install the latest versions and hit compatibility walls like:
 *
 *   @react-three/fiber v8 + React 19 → TypeError: ReactCurrentOwner
 *
 * This module centralizes the "safe bundles" siteforge has tested.
 * Every new library added here must be verified against the rest of the
 * stack it's bundled with.
 *
 * Philosophy: ship fewer options, but ship versions that actually work.
 */

export interface DependencyPin {
  name: string;
  version: string;
  /** Why this exact version, not the latest */
  reason?: string;
}

export interface DependencyBundle {
  /** Core dependencies (runtime) */
  dependencies: DependencyPin[];
  /** Dev dependencies */
  devDependencies: DependencyPin[];
  /** Critical compatibility notes to embed in CLAUDE.md */
  notes: string[];
}

// ============================================================================
// Next.js 15 base stack — the foundation every preset builds on
// ============================================================================

export const NEXTJS_15_BASE: DependencyBundle = {
  dependencies: [
    { name: 'next', version: '^15.3.0' },
    { name: 'react', version: '^18.3.1', reason: 'React 19 breaks R3F v8 and many animation libs — use 18 until ecosystem catches up' },
    { name: 'react-dom', version: '^18.3.1' },
  ],
  devDependencies: [
    { name: 'typescript', version: '^5.8.3' },
    { name: '@types/node', version: '^22.14.1' },
    { name: '@types/react', version: '^18.3.20' },
    { name: '@types/react-dom', version: '^18.3.5' },
    { name: 'eslint', version: '^9.25.0' },
    { name: 'eslint-config-next', version: '^15.3.0' },
  ],
  notes: [
    'Use React 18.3 (not 19) — most animation and 3D libraries still target 18',
    'When React 19 support lands in the ecosystem (R3F v9, etc.), this pin can be relaxed',
  ],
};

// ============================================================================
// Animation bundles — pinned by level
// ============================================================================

export const ANIMATION_BUNDLES = {
  none: {
    dependencies: [],
    devDependencies: [],
    notes: [],
  } as DependencyBundle,

  subtle: {
    dependencies: [],
    devDependencies: [],
    notes: ['Subtle animation uses CSS transitions only — no JS libraries needed'],
  } as DependencyBundle,

  medium: {
    dependencies: [
      { name: 'framer-motion', version: '^11.18.2', reason: 'v11 targets React 18; v12 requires React 19' },
    ],
    devDependencies: [],
    notes: [
      'Framer Motion v11 works with React 18.3 — do not upgrade to v12 yet',
    ],
  } as DependencyBundle,

  heavy: {
    dependencies: [
      { name: 'framer-motion', version: '^11.18.2' },
      { name: 'gsap', version: '^3.12.7' },
      { name: 'lenis', version: '^1.2.3', reason: 'Smooth scroll — required for scroll-driven GSAP' },
    ],
    devDependencies: [],
    notes: [
      'Framer Motion v11 + GSAP 3.12 + Lenis 1.2 is the tested combination',
      'GSAP ScrollTrigger must be registered in a useEffect, not at module top-level',
      'Wrap Lenis in a client-only provider component',
    ],
  } as DependencyBundle,

  showcase: {
    dependencies: [
      { name: 'framer-motion', version: '^11.18.2' },
      { name: 'gsap', version: '^3.12.7' },
      { name: 'lenis', version: '^1.2.3' },
    ],
    devDependencies: [],
    notes: [
      'IMPORTANT: For the "showcase" level, use SVG + Canvas 2D animations instead of React Three Fiber',
      'React Three Fiber v8 is incompatible with React 19 and has SSR issues in Next.js 15 App Router even with dynamic imports',
      'For WebGL-style hero effects, build them with animated SVG (motion.svg, motion.path, motion.polygon) and Canvas 2D via useAnimationFrame',
      'This gives 90% of the visual impact with zero compatibility risk',
      'If 3D is absolutely required, use Spline (spline.design) embeds — they are framework-agnostic iframes',
    ],
  } as DependencyBundle,
};

// ============================================================================
// i18n bundle
// ============================================================================

export const I18N_NEXT_INTL: DependencyBundle = {
  dependencies: [
    { name: 'next-intl', version: '^3.26.5' },
  ],
  devDependencies: [],
  notes: [
    'Create middleware.ts at project root with next-intl middleware',
    'Locale routing goes through app/[locale]/ — all pages must be inside this segment',
  ],
};

// ============================================================================
// Tailwind 4 bundle
// ============================================================================

export const TAILWIND_4: DependencyBundle = {
  dependencies: [],
  devDependencies: [
    { name: 'tailwindcss', version: '^4.1.4' },
    { name: '@tailwindcss/postcss', version: '^4.1.4' },
    { name: 'postcss', version: '^8.5.3' },
  ],
  notes: [
    'Tailwind 4 uses CSS-first config via @theme block in globals.css',
    'Do NOT create tailwind.config.ts — put theme tokens in app/globals.css',
    'Create postcss.config.mjs with @tailwindcss/postcss plugin',
  ],
};

// ============================================================================
// Forms bundle
// ============================================================================

export const FORMS_RHF_ZOD: DependencyBundle = {
  dependencies: [
    { name: 'react-hook-form', version: '^7.55.0' },
    { name: '@hookform/resolvers', version: '^3.10.0' },
    { name: 'zod', version: '^3.24.2' },
  ],
  devDependencies: [],
  notes: [],
};

// ============================================================================
// Common UI bundle
// ============================================================================

export const COMMON_UI: DependencyBundle = {
  dependencies: [
    { name: 'next-themes', version: '^0.4.4' },
    { name: 'lucide-react', version: '^0.445.0' },
    { name: 'clsx', version: '^2.1.1' },
    { name: 'tailwind-merge', version: '^2.5.5' },
  ],
  devDependencies: [],
  notes: [
    'next-themes must be wrapped in a client-only ThemeProvider',
    'Use `clsx` + `tailwind-merge` via a `cn()` utility for conditional classes',
  ],
};

// ============================================================================
// Merger — combine multiple bundles into a final dependency list
// ============================================================================

export function mergeBundles(...bundles: DependencyBundle[]): DependencyBundle {
  const depMap = new Map<string, DependencyPin>();
  const devDepMap = new Map<string, DependencyPin>();
  const allNotes: string[] = [];

  for (const bundle of bundles) {
    for (const dep of bundle.dependencies) {
      // Later bundles override earlier ones — safer to have later, more specific bundles win
      depMap.set(dep.name, dep);
    }
    for (const dep of bundle.devDependencies) {
      devDepMap.set(dep.name, dep);
    }
    allNotes.push(...bundle.notes);
  }

  return {
    dependencies: Array.from(depMap.values()),
    devDependencies: Array.from(devDepMap.values()),
    notes: [...new Set(allNotes)], // dedupe notes
  };
}

export function formatDependenciesForMarkdown(bundle: DependencyBundle): string {
  const lines: string[] = [];

  if (bundle.dependencies.length > 0) {
    lines.push('**Runtime dependencies (exact versions):**');
    lines.push('```json');
    lines.push('"dependencies": {');
    const deps = bundle.dependencies
      .map((d) => `  "${d.name}": "${d.version}"`)
      .join(',\n');
    lines.push(deps);
    lines.push('}');
    lines.push('```');
    lines.push('');
  }

  if (bundle.devDependencies.length > 0) {
    lines.push('**Dev dependencies (exact versions):**');
    lines.push('```json');
    lines.push('"devDependencies": {');
    const devDeps = bundle.devDependencies
      .map((d) => `  "${d.name}": "${d.version}"`)
      .join(',\n');
    lines.push(devDeps);
    lines.push('}');
    lines.push('```');
    lines.push('');
  }

  if (bundle.notes.length > 0) {
    lines.push('**Compatibility notes:**');
    for (const note of bundle.notes) {
      lines.push(`- ⚠ ${note}`);
    }
    lines.push('');
  }

  // Show the "why" for any pin that has a reason
  const pinsWithReasons = [...bundle.dependencies, ...bundle.devDependencies].filter(
    (d) => d.reason
  );
  if (pinsWithReasons.length > 0) {
    lines.push('**Why these exact versions:**');
    for (const pin of pinsWithReasons) {
      lines.push(`- \`${pin.name}@${pin.version}\` — ${pin.reason}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}
