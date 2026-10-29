/**
 * CLAUDE.md section generators
 *
 * Helper functions that produce specific sections of the CLAUDE.md output.
 * Kept separate from the main generator for readability and testability.
 */

import type { SiteforgeConfig, SectionKey } from '../types/config.js';

// ============================================================================
// Tech Stack section
// ============================================================================

export function generateTechStackSection(config: SiteforgeConfig): string {
  const { stack, design, regional } = config;

  const lines: string[] = ['\n## Tech Stack'];

  lines.push(`- **Framework:** ${frameworkName(stack.framework)}`);
  lines.push(`- **Language:** ${stack.typescript ? `TypeScript${stack.typescriptStrict ? ' (strict)' : ''}` : 'JavaScript'}`);
  lines.push(`- **Styling:** ${cssSolutionName(stack.css)}`);

  if (design.animation !== 'none') {
    const animPackages: Record<string, string> = {
      subtle: 'CSS transitions only',
      medium: 'Framer Motion',
      heavy: 'Framer Motion + GSAP + Lenis',
      showcase: 'Framer Motion + GSAP + Lenis + animated SVG/Canvas (see Critical Build Rules — no R3F)',
    };
    lines.push(`- **Animation:** ${animPackages[design.animation] ?? design.animation}`);
  }

  lines.push(`- **Icons:** ${iconLibraryName(design.iconStyle)}`);
  lines.push(`- **Forms:** ${stack.validation === 'none' ? 'N/A' : `React Hook Form + ${stack.validation}`}`);

  if (regional.languages.length > 1) {
    lines.push(`- **i18n:** ${regional.i18nLibrary}`);
  }

  if (stack.analytics !== 'none') {
    lines.push(`- **Analytics:** ${stack.analytics}`);
  }

  if (stack.errorTracking !== 'none') {
    lines.push(`- **Error Tracking:** ${stack.errorTracking}`);
  }

  if (stack.testing !== 'none') {
    lines.push(`- **Testing:** ${testingName(stack.testing)}`);
  }

  return lines.join('\n');
}

function frameworkName(fw: string): string {
  const names: Record<string, string> = {
    nextjs: 'Next.js 15 (App Router)',
    astro: 'Astro 5',
    'vite-react': 'React + Vite',
    'static-html': 'Static HTML/CSS/JS',
  };
  return names[fw] ?? fw;
}

function cssSolutionName(css: string): string {
  const names: Record<string, string> = {
    'tailwind-shadcn': 'Tailwind CSS 4 + shadcn/ui',
    tailwind: 'Tailwind CSS 4',
    'css-modules': 'CSS Modules',
    'styled-components': 'Styled Components',
    'plain-css': 'Plain CSS',
  };
  return names[css] ?? css;
}

function iconLibraryName(style: string): string {
  const names: Record<string, string> = {
    outline: 'Lucide React (outline)',
    solid: 'Heroicons (solid)',
    duotone: 'Phosphor (duotone)',
    'hand-drawn': 'Iconoir (hand-drawn)',
    '3d': 'Custom 3D icon set',
  };
  return names[style] ?? style;
}

function testingName(testing: string): string {
  const names: Record<string, string> = {
    vitest: 'Vitest (unit)',
    'vitest-playwright': 'Vitest + Playwright (unit + e2e)',
    'jest-cypress': 'Jest + Cypress',
  };
  return names[testing] ?? testing;
}

// ============================================================================
// Sections to Build guidance
// ============================================================================

interface SectionSpec {
  title: string;
  description: string;
  requirements: string[];
}

const SECTION_SPECS: Record<SectionKey, SectionSpec> = {
  navigation: {
    title: 'Navigation / Header',
    description: 'Sticky top navigation with logo, links, and CTA',
    requirements: [
      'Sticky positioning with backdrop blur on scroll',
      'Mobile hamburger menu with slide-in drawer',
      'Logo on left, nav links center, CTA on right',
      'Active link indicator',
    ],
  },
  hero: {
    title: 'Hero',
    description: 'Above-the-fold headline section',
    requirements: [
      'Use the hero structure from Design Tokens section',
      'Compelling headline using display type scale',
      'Clear subheadline explaining value proposition',
      'Primary CTA button + secondary ghost button',
      'Optional: animated badge above headline',
    ],
  },
  features: {
    title: 'Features / Özellikler',
    description: '3-6 key feature highlights',
    requirements: [
      'Grid layout (3 columns on desktop, 1 on mobile)',
      'Each feature card: icon + title + short description',
      'Use card style from Design Tokens',
      'Icons should be meaningful, not generic',
    ],
  },
  'how-it-works': {
    title: 'How It Works',
    description: 'Step-by-step explanation',
    requirements: [
      '3-4 numbered steps',
      'Visual connector between steps',
      'Each step: number + title + description',
      'Optional: illustration or screenshot per step',
    ],
  },
  pricing: {
    title: 'Pricing',
    description: 'Tier comparison',
    requirements: [
      '3 tier cards side by side',
      'Monthly/yearly toggle with savings indicator',
      'Highlight recommended tier (different background or border)',
      'Feature checklist per tier',
      'Clear CTA button per tier',
    ],
  },
  testimonials: {
    title: 'Testimonials',
    description: 'Social proof from customers',
    requirements: [
      'Carousel or grid of testimonial cards',
      'Each card: quote + name + role + avatar',
      'Optional: company logos bar above',
    ],
  },
  team: {
    title: 'Team',
    description: 'About the team behind the product',
    requirements: [
      'Grid of team member cards',
      'Each card: photo + name + role + social links',
    ],
  },
  faq: {
    title: 'FAQ',
    description: 'Frequently asked questions',
    requirements: [
      'Accordion component (single-open or multi-open)',
      '8-12 questions covering common objections',
      'Smooth expand/collapse animation',
    ],
  },
  'blog-preview': {
    title: 'Blog Preview',
    description: 'Latest blog posts grid',
    requirements: [
      '3-column grid of latest posts',
      'Each card: thumbnail + title + date + excerpt',
      'Link to full blog page',
    ],
  },
  newsletter: {
    title: 'Newsletter Signup',
    description: 'Email capture form',
    requirements: [
      'Headline + subheadline',
      'Email input + submit button inline',
      'Privacy note below form',
      'Success state after submission',
    ],
  },
  footer: {
    title: 'Footer',
    description: 'Site footer with links and legal',
    requirements: [
      'Logo + tagline on left',
      'Link columns (Product, Company, Legal)',
      'Social media icons',
      'Copyright notice',
      'Language switcher (if multi-lingual)',
    ],
  },
  'cookie-banner': {
    title: 'Cookie Consent Banner',
    description: 'GDPR/KVKK compliance banner',
    requirements: [
      'Bottom-fixed banner on first visit',
      'Accept all / Reject all / Customize buttons',
      'Persist choice in localStorage',
      'Respects user choice on subsequent visits',
    ],
  },
};

export function generateSectionGuidance(
  sections: SectionKey[],
  _config: SiteforgeConfig
): string {
  const lines: string[] = [
    'Build each section as a separate component in `components/sections/`.',
    'Use the design tokens defined above — do not invent new values.',
    '',
  ];

  sections.forEach((key, index) => {
    const spec = SECTION_SPECS[key];
    if (!spec) return;

    const componentName = key
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');

    lines.push(`### ${index + 1}. ${spec.title}`);
    lines.push(`**File:** \`components/sections/${componentName}.tsx\``);
    lines.push(`**Purpose:** ${spec.description}`);
    lines.push('**Requirements:**');
    spec.requirements.forEach((req) => lines.push(`- ${req}`));
    lines.push('');
  });

  return lines.join('\n');
}

// ============================================================================
// File Structure
// ============================================================================

export function generateFileStructure(config: SiteforgeConfig): string {
  const { stack, regional, sections, seo, payment } = config;
  const isNextJs = stack.framework === 'nextjs';
  const hasI18n = regional.languages.length > 1;
  const localePrefix = hasI18n ? '[locale]/' : '';

  if (!isNextJs) {
    return '```\n(File structure for ' + stack.framework + ' — see framework-specific docs)\n```';
  }

  const lines: string[] = ['```'];
  lines.push(`${config.projectName}/`);
  lines.push('├── app/');
  lines.push(`│   ├── ${localePrefix}layout.tsx          # Root layout with fonts + providers`);
  lines.push(`│   ├── ${localePrefix}page.tsx            # Home page (imports all sections)`);
  lines.push('│   ├── globals.css            # Tailwind 4 @import + @theme design tokens');

  seo.legalPages.forEach((page) => {
    lines.push(`│   ├── ${page}/page.tsx         # Legal page`);
  });

  if (seo.package === 'full') {
    lines.push('│   ├── sitemap.ts             # Dynamic sitemap');
    lines.push('│   ├── robots.ts              # robots.txt');
  }
  if (seo.dynamicOgImage) {
    lines.push('│   ├── opengraph-image.tsx    # Dynamic OG image');
  }

  if (payment.enabled && payment.generateWebhook) {
    lines.push(`│   └── api/webhooks/${payment.provider}/route.ts  # Webhook handler`);
  }

  lines.push('├── components/');
  lines.push('│   ├── sections/              # One file per section');
  sections.forEach((key) => {
    const componentName = key
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
    lines.push(`│   │   ├── ${componentName}.tsx`);
  });
  lines.push('│   ├── ui/                    # shadcn/ui primitives');
  lines.push('│   └── providers/             # Theme, i18n providers');

  if (hasI18n) {
    lines.push('├── messages/');
    regional.languages.forEach((lang) => {
      lines.push(`│   ├── ${lang}.json`);
    });
    lines.push('├── i18n.ts                    # next-intl config');
    lines.push('├── middleware.ts              # Locale routing middleware');
  }

  lines.push('├── public/                    # Static assets');
  lines.push('├── postcss.config.mjs         # @tailwindcss/postcss (no tailwind.config.ts)');
  lines.push('├── tsconfig.json');
  lines.push('├── next.config.ts');
  lines.push('├── .env.example');
  lines.push('├── CLAUDE.md                  # This file');
  lines.push('└── .siteforge.json            # Siteforge config (do not edit manually)');
  lines.push('```');

  return lines.join('\n');
}

// ============================================================================
// DO NOT list (anti-patterns)
// ============================================================================

export function generateDoNotList(config: SiteforgeConfig): string {
  const items: string[] = [];

  items.push('- **Do NOT use lorem ipsum** — write realistic, specific content');
  items.push('- **Do NOT use inline styles** — use Tailwind classes defined in Design Tokens');
  items.push('- **Do NOT invent new design values** — stick to the token scale above');
  items.push('- **Do NOT use React 19** — pin React to ^18.3.1; React 19 breaks many animation libraries');
  items.push('- **Do NOT use React Three Fiber** — use animated SVG + Canvas 2D or Spline embeds instead (see Critical Build Rules)');
  items.push('- **Do NOT import browser-only components statically** — always use `dynamic(..., { ssr: false })` for anything touching `window`, `document`, `canvas`, or `useAnimationFrame`');
  items.push('- **Do NOT create `tailwind.config.ts`** with Tailwind 4 — use `@theme` block in `globals.css` instead');

  if (config.stack.typescriptStrict) {
    items.push('- **Do NOT use `any` type** — strict TypeScript is enabled');
  }

  if (config.regional.languages.length > 1) {
    items.push('- **Do NOT hardcode strings** — all user-facing text from `messages/*.json`');
  }

  if (config.payment.enabled) {
    items.push('- **Do NOT hardcode payment price IDs** — read from environment variables');
    items.push('- **Do NOT skip webhook signature verification** — security critical');
  }

  if (config.design.style !== 'playful') {
    items.push('- **Do NOT use emojis as primary iconography** — use the icon library');
  }

  items.push('- **Do NOT skip accessibility** — every interactive element needs ARIA + keyboard support');
  items.push('- **Do NOT use `<img>`** — always use `next/image` with proper dimensions');
  items.push('- **Do NOT import Google Fonts via `<link>`** — use `next/font/google`');

  if (config.design.animation === 'none') {
    items.push('- **Do NOT add any motion libraries** — user explicitly chose no animations');
  }

  return items.join('\n');
}
