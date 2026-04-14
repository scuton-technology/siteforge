/**
 * Design Token Mapping
 *
 * Converts abstract design choices from .siteforge.json into concrete
 * Tailwind classes, CSS values, and build directives that Claude Code
 * can use verbatim without guessing.
 *
 * This is the heart of siteforge's value: every choice becomes a
 * specific, copy-pasteable token.
 */

import type {
  DesignConfig,
  BorderRadiusStyle,
  ShadowStyle,
  LayoutDensity,
  BackgroundStyle,
  ComponentStyle,
  ButtonStyle,
  AnimationLevel,
  TypographyStyle,
  TypeScale,
  HeroLayout,
  IconStyle,
  DesignStyle,
} from '../types/config.js';

// ============================================================================
// Tailwind class mappings
// ============================================================================

export const RADIUS_TOKENS: Record<BorderRadiusStyle, {
  small: string;
  medium: string;
  large: string;
  pill: string;
}> = {
  sharp: {
    small: 'rounded-none',
    medium: 'rounded-none',
    large: 'rounded-none',
    pill: 'rounded-none',
  },
  subtle: {
    small: 'rounded',
    medium: 'rounded-md',
    large: 'rounded-lg',
    pill: 'rounded-full',
  },
  rounded: {
    small: 'rounded-md',
    medium: 'rounded-xl',
    large: 'rounded-2xl',
    pill: 'rounded-full',
  },
  pill: {
    small: 'rounded-full',
    medium: 'rounded-full',
    large: 'rounded-3xl',
    pill: 'rounded-full',
  },
};

export const SHADOW_TOKENS: Record<ShadowStyle, {
  base: string;
  hover: string;
  description: string;
}> = {
  none: {
    base: '',
    hover: '',
    description: 'No shadows — pure flat design',
  },
  soft: {
    base: 'shadow-lg shadow-primary/10',
    hover: 'hover:shadow-xl hover:shadow-primary/20',
    description: 'Soft, diffused shadows with primary color tint',
  },
  hard: {
    base: 'shadow-[4px_4px_0_0_rgba(0,0,0,1)]',
    hover: 'hover:shadow-[6px_6px_0_0_rgba(0,0,0,1)]',
    description: 'Hard offset shadows (neo-brutalist)',
  },
  neon: {
    base: 'shadow-[0_0_40px_rgba(99,102,241,0.4)]',
    hover: 'hover:shadow-[0_0_60px_rgba(99,102,241,0.6)]',
    description: 'Colored glow effect using primary color',
  },
  layered: {
    base: 'shadow-[0_1px_2px_rgba(0,0,0,0.04),0_4px_16px_rgba(0,0,0,0.06),0_16px_48px_rgba(0,0,0,0.08)]',
    hover: 'hover:shadow-[0_2px_4px_rgba(0,0,0,0.06),0_8px_24px_rgba(0,0,0,0.08),0_24px_64px_rgba(0,0,0,0.10)]',
    description: 'Multi-layered depth shadows',
  },
};

export const SPACING_TOKENS: Record<LayoutDensity, {
  sectionPadding: string;
  containerMaxWidth: string;
  containerPadding: string;
  elementGap: string;
  cardPadding: string;
  description: string;
}> = {
  spacious: {
    sectionPadding: 'py-24 md:py-32',
    containerMaxWidth: 'max-w-6xl',
    containerPadding: 'px-6 md:px-8',
    elementGap: 'gap-8 md:gap-12',
    cardPadding: 'p-8 md:p-10',
    description: 'Generous whitespace, premium feel',
  },
  balanced: {
    sectionPadding: 'py-16 md:py-24',
    containerMaxWidth: 'max-w-6xl',
    containerPadding: 'px-6',
    elementGap: 'gap-6 md:gap-8',
    cardPadding: 'p-6 md:p-8',
    description: 'Classic balanced spacing',
  },
  dense: {
    sectionPadding: 'py-8 md:py-12',
    containerMaxWidth: 'max-w-7xl',
    containerPadding: 'px-4',
    elementGap: 'gap-4',
    cardPadding: 'p-4 md:p-6',
    description: 'Information-dense, dashboard-like',
  },
};

export const BACKGROUND_TOKENS: Record<BackgroundStyle, {
  implementation: string;
  description: string;
}> = {
  solid: {
    implementation: 'bg-white dark:bg-zinc-950',
    description: 'Single solid color, flat',
  },
  'subtle-gradient': {
    implementation: 'bg-gradient-to-br from-white via-white to-primary/5 dark:from-zinc-950 dark:via-zinc-950 dark:to-primary/10',
    description: 'Subtle single-axis gradient',
  },
  'mesh-gradient': {
    implementation: `bg-white dark:bg-zinc-950 relative overflow-hidden
  before:absolute before:inset-0 before:bg-[radial-gradient(circle_at_20%_50%,theme(colors.primary.DEFAULT/0.15),transparent_50%)]
  after:absolute after:inset-0 after:bg-[radial-gradient(circle_at_80%_80%,theme(colors.primary.DEFAULT/0.1),transparent_50%)]`,
    description: 'Multi-point radial mesh gradient (modern SaaS)',
  },
  animated: {
    implementation: `bg-white dark:bg-zinc-950 relative overflow-hidden
  [&>.bg-blob]:absolute [&>.bg-blob]:rounded-full [&>.bg-blob]:blur-3xl [&>.bg-blob]:animate-pulse
  /* Add <div className="bg-blob w-96 h-96 bg-primary/20 top-0 left-0" /> inside */`,
    description: 'Animated floating gradient blobs (requires blob divs)',
  },
  grid: {
    implementation: 'bg-white dark:bg-zinc-950 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]',
    description: 'Subtle grid pattern background',
  },
  noise: {
    implementation: `bg-white dark:bg-zinc-950 relative
  after:absolute after:inset-0 after:pointer-events-none
  after:bg-[url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.08'/%3E%3C/svg%3E")]`,
    description: 'Film grain noise texture overlay',
  },
};

export const TYPOGRAPHY_TOKENS: Record<TypographyStyle, {
  googleFontImport: string;
  cssVariable: string;
  nextFontImport: string;
  description: string;
}> = {
  'modern-sans': {
    googleFontImport: 'Inter:wght@400;500;600;700;800',
    cssVariable: '--font-sans',
    nextFontImport: `import { Inter } from 'next/font/google';
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });`,
    description: 'Inter — the safest, most versatile modern sans',
  },
  'geometric-sans': {
    googleFontImport: 'DM+Sans:wght@400;500;600;700',
    cssVariable: '--font-sans',
    nextFontImport: `import { DM_Sans } from 'next/font/google';
const dmSans = DM_Sans({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });`,
    description: 'DM Sans — geometric, friendly, modern',
  },
  'humanist-sans': {
    googleFontImport: 'Figtree:wght@400;500;600;700',
    cssVariable: '--font-sans',
    nextFontImport: `import { Figtree } from 'next/font/google';
const figtree = Figtree({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });`,
    description: 'Figtree — warm, humanist sans',
  },
  'classic-serif': {
    googleFontImport: 'Playfair+Display:wght@400;500;600;700;800',
    cssVariable: '--font-serif',
    nextFontImport: `import { Playfair_Display, Inter } from 'next/font/google';
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });`,
    description: 'Playfair Display for headings, Inter for body',
  },
  'modern-serif': {
    googleFontImport: 'Fraunces:wght@400;500;600;700;800',
    cssVariable: '--font-serif',
    nextFontImport: `import { Fraunces, Inter } from 'next/font/google';
const fraunces = Fraunces({ subsets: ['latin'], variable: '--font-serif', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });`,
    description: 'Fraunces — modern luxury serif',
  },
  mono: {
    googleFontImport: 'JetBrains+Mono:wght@400;500;600;700',
    cssVariable: '--font-mono',
    nextFontImport: `import { JetBrains_Mono } from 'next/font/google';
const jetbrains = JetBrains_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap' });`,
    description: 'JetBrains Mono — tech/terminal aesthetic',
  },
  mixed: {
    googleFontImport: 'Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700',
    cssVariable: '--font-serif',
    nextFontImport: `import { Instrument_Serif, Inter } from 'next/font/google';
const instrument = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });`,
    description: 'Instrument Serif headings + Inter body (editorial mix)',
  },
  custom: {
    googleFontImport: '',
    cssVariable: '--font-sans',
    nextFontImport: `// User-specified custom font`,
    description: 'Custom font (specified by user)',
  },
};

export const TYPE_SCALE_TOKENS: Record<TypeScale, {
  display: string;
  h1: string;
  h2: string;
  h3: string;
  h4: string;
  body: string;
  small: string;
}> = {
  compact: {
    display: 'text-4xl md:text-5xl font-bold tracking-tight',
    h1: 'text-3xl md:text-4xl font-bold tracking-tight',
    h2: 'text-2xl md:text-3xl font-semibold',
    h3: 'text-xl font-semibold',
    h4: 'text-lg font-semibold',
    body: 'text-sm md:text-base leading-relaxed',
    small: 'text-xs text-muted-foreground',
  },
  balanced: {
    display: 'text-5xl md:text-7xl font-bold tracking-tight',
    h1: 'text-4xl md:text-5xl font-bold tracking-tight',
    h2: 'text-3xl md:text-4xl font-semibold',
    h3: 'text-2xl font-semibold',
    h4: 'text-xl font-semibold',
    body: 'text-base md:text-lg text-muted-foreground leading-relaxed',
    small: 'text-sm text-muted-foreground',
  },
  dramatic: {
    display: 'text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter',
    h1: 'text-5xl md:text-7xl font-bold tracking-tighter',
    h2: 'text-4xl md:text-5xl font-semibold tracking-tight',
    h3: 'text-3xl font-semibold',
    h4: 'text-2xl font-semibold',
    body: 'text-lg md:text-xl text-muted-foreground leading-relaxed',
    small: 'text-base text-muted-foreground',
  },
};

export const BUTTON_TOKENS: Record<ButtonStyle, {
  base: string;
  description: string;
}> = {
  'solid-pill': {
    base: 'bg-primary text-primary-foreground rounded-full px-6 py-3 font-medium hover:bg-primary/90 transition-colors',
    description: 'Solid fill, pill shape',
  },
  'solid-rounded': {
    base: 'bg-primary text-primary-foreground rounded-xl px-6 py-3 font-medium hover:bg-primary/90 transition-colors',
    description: 'Solid fill, rounded corners',
  },
  outlined: {
    base: 'border-2 border-primary text-primary rounded-xl px-6 py-3 font-medium hover:bg-primary hover:text-primary-foreground transition-colors',
    description: 'Outlined, transparent bg, fills on hover',
  },
  'gradient-fill': {
    base: 'bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-xl px-6 py-3 font-medium hover:from-primary/90 hover:to-primary/70 transition-all',
    description: 'Gradient fill',
  },
  glass: {
    base: 'bg-white/10 backdrop-blur-md border border-white/20 text-foreground rounded-xl px-6 py-3 font-medium hover:bg-white/20 transition-all',
    description: 'Glassmorphism button',
  },
  'neo-brutalist': {
    base: 'bg-primary text-primary-foreground rounded-none border-2 border-black px-6 py-3 font-bold shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:shadow-[2px_2px_0_0_rgba(0,0,0,1)] hover:translate-x-[2px] hover:translate-y-[2px] transition-all',
    description: 'Neo-brutalist with offset shadow',
  },
};

export function getCardClasses(
  componentStyle: ComponentStyle,
  borderRadius: BorderRadiusStyle
): string {
  const base = COMPONENT_CARD_TOKENS[componentStyle];
  const radiusClass = RADIUS_TOKENS[borderRadius].medium;
  // Replace the hard-coded rounded-xl with the actual radius token
  return base.replace(/rounded-\w+/g, radiusClass);
}

export const COMPONENT_CARD_TOKENS: Record<ComponentStyle, string> = {
  flat: 'bg-white dark:bg-zinc-900 p-6 rounded-xl',
  outlined: 'bg-transparent border border-zinc-200 dark:border-zinc-800 p-6 rounded-xl',
  'soft-filled': 'bg-zinc-50 dark:bg-zinc-900 p-6 rounded-xl',
  glass: 'bg-white/60 dark:bg-zinc-900/60 backdrop-blur-xl border border-white/20 dark:border-white/10 p-6 rounded-xl',
  gradient: 'bg-gradient-to-br from-white to-zinc-50 dark:from-zinc-900 dark:to-zinc-950 border border-zinc-200/50 dark:border-zinc-800/50 p-6 rounded-xl',
  raised: 'bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-lg shadow-black/5 p-6 rounded-xl hover:shadow-xl transition-shadow',
};

export const ANIMATION_TOKENS: Record<AnimationLevel, {
  library: string;
  packages: string[];
  description: string;
  guidelines: string;
}> = {
  none: {
    library: 'none',
    packages: [],
    description: 'Zero animations — all transitions disabled',
    guidelines: 'Do not use Framer Motion, GSAP, or CSS transitions beyond color/bg on hover.',
  },
  subtle: {
    library: 'css-transitions',
    packages: [],
    description: 'CSS-only hover + fade transitions',
    guidelines: 'Use Tailwind transition-colors, transition-opacity. No scroll animations. No Framer Motion.',
  },
  medium: {
    library: 'framer-motion',
    packages: ['framer-motion'],
    description: 'Scroll reveals + stagger via Framer Motion',
    guidelines: `Use Framer Motion for viewport-triggered reveals.
Default variants: { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }
Stagger: 0.1s between children.
Easing: [0.16, 1, 0.3, 1] (ease-out-expo).
viewport={{ once: true, margin: "-100px" }}`,
  },
  heavy: {
    library: 'framer-motion + gsap',
    packages: ['framer-motion', 'gsap'],
    description: 'Parallax + full motion via GSAP ScrollTrigger',
    guidelines: `Combine Framer Motion for component animations with GSAP ScrollTrigger for parallax and scroll-driven effects.
Register ScrollTrigger in a useEffect. Use Lenis for smooth scroll.`,
  },
  showcase: {
    library: 'framer-motion + gsap + lenis + SVG/Canvas 2D',
    packages: ['framer-motion', 'gsap', 'lenis'],
    description: 'Premium motion: scroll-driven SVG paths, Canvas 2D particles, GSAP timelines',
    guidelines: `Premium motion showcase without the compatibility pain of WebGL/R3F:
- Lenis for smooth scroll (wrap in client-only provider)
- GSAP ScrollTrigger for scroll-driven timelines (register in useEffect, not at module top)
- Animated SVG (motion.svg, motion.path, motion.polygon, motion.circle) for hero visuals — parametric paths, wireframe shapes
- Canvas 2D via useAnimationFrame for particle fields and reactive backgrounds
- Framer Motion for all UI component transitions

IMPORTANT RULES:
- Any component using useEffect, useAnimationFrame, canvas, or window must be dynamically imported with { ssr: false }
- Do NOT use React Three Fiber — it is incompatible with React 19 and has SSR issues in Next.js 15 App Router
- For actual 3D needs, use Spline (spline.design) embeds instead — framework-agnostic, zero compatibility risk
- Animated SVG with parametric math (torus knots, lissajous curves, hexagonal grids) gives 90% of the WebGL impact with zero risk`,
  },
};

export const HERO_LAYOUT_TOKENS: Record<HeroLayout, {
  structure: string;
  description: string;
}> = {
  centered: {
    structure: `<section className="min-h-screen flex items-center justify-center">
  <div className="max-w-4xl mx-auto text-center px-6">
    <Badge />
    <h1 className="[display-class]">Headline</h1>
    <p className="[body-class] mt-6">Subheadline</p>
    <div className="flex gap-4 justify-center mt-8">
      <PrimaryCTA />
      <SecondaryCTA />
    </div>
  </div>
</section>`,
    description: 'Centered headline + CTA stack',
  },
  split: {
    structure: `<section className="min-h-screen grid md:grid-cols-2 gap-12 items-center max-w-7xl mx-auto px-6">
  <div>
    <Badge />
    <h1 className="[display-class]">Headline</h1>
    <p className="[body-class] mt-6">Subheadline</p>
    <div className="flex gap-4 mt-8"><PrimaryCTA /><SecondaryCTA /></div>
  </div>
  <div className="relative">
    <ProductVisual />
  </div>
</section>`,
    description: 'Text left, visual right — classic SaaS',
  },
  'fullscreen-video': {
    structure: `<section className="relative min-h-screen flex items-center justify-center overflow-hidden">
  <video autoPlay muted loop playsInline className="absolute inset-0 w-full h-full object-cover">
    <source src="/hero.mp4" type="video/mp4" />
  </video>
  <div className="absolute inset-0 bg-black/50" />
  <div className="relative z-10 text-center text-white max-w-4xl px-6">
    <h1 className="[display-class]">Headline</h1>
    <PrimaryCTA />
  </div>
</section>`,
    description: 'Fullscreen background video with overlay',
  },
  'animated-gradient': {
    structure: `<section className="relative min-h-screen flex items-center justify-center overflow-hidden">
  <div className="absolute inset-0 bg-gradient-to-br from-primary via-purple-500 to-pink-500 animate-gradient-shift" />
  <div className="relative z-10 text-center max-w-4xl px-6">
    <h1 className="[display-class] text-white">Headline</h1>
    <PrimaryCTA />
  </div>
</section>
// Requires @keyframes gradient-shift in globals.css`,
    description: 'Animated multi-color gradient background',
  },
  '3d': {
    structure: `// IMPORTANT: Do NOT use React Three Fiber — it has React 19 incompatibility
// and SSR issues in Next.js 15 App Router. Use animated SVG + Canvas 2D instead.
// This gives 90% of the visual impact with zero compatibility risk.

// components/sections/HeroCanvas.tsx (MUST be dynamically imported with ssr: false)
'use client';
import { useEffect, useRef } from 'react';
import { motion, useAnimationFrame } from 'framer-motion';

// Rotating parametric SVG path (torus knot approximation)
function TorusKnot() {
  const points: string[] = [];
  const p = 2, q = 3, steps = 200, R = 82, r = 24;
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const phi = (q / p) * t;
    const x = (R + r * Math.cos(phi)) * Math.cos(t);
    const y = (R + r * Math.cos(phi)) * Math.sin(t);
    points.push(\`\${i === 0 ? 'M' : 'L'}\${x.toFixed(2)},\${y.toFixed(2)}\`);
  }
  return (
    <motion.svg viewBox="-120 -120 240 240" className="absolute inset-0"
      animate={{ rotate: -360 }}
      transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
      <path d={points.join(' ')} fill="none" stroke="#6366f1" strokeWidth="1.2" opacity={0.4} />
    </motion.svg>
  );
}

// Canvas 2D particle field (uses useAnimationFrame from framer-motion)
function Particles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Array<{x:number;y:number;size:number;speed:number;opacity:number}>>([]);
  useEffect(() => {
    particlesRef.current = Array.from({ length: 80 }, () => ({
      x: Math.random(), y: Math.random(),
      size: Math.random() * 1.8 + 0.4,
      speed: Math.random() * 0.00012 + 0.00005,
      opacity: Math.random() * 0.5 + 0.15,
    }));
  }, []);
  useAnimationFrame(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    ctx.clearRect(0, 0, w, h);
    for (const p of particlesRef.current) {
      p.y -= p.speed;
      if (p.y < 0) p.y = 1;
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.size, 0, Math.PI * 2);
      ctx.fillStyle = \`rgba(99,102,241,\${p.opacity})\`;
      ctx.fill();
    }
  });
  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" aria-hidden="true" />;
}

export default function HeroCanvas() {
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <TorusKnot />
      <Particles />
    </div>
  );
}

// components/sections/Hero.tsx (parent)
'use client';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';

// CRITICAL: ssr: false is required because HeroCanvas uses useAnimationFrame + canvas
const HeroCanvas = dynamic(() => import('./HeroCanvas'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
});

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <HeroCanvas />
      </div>
      <div className="relative z-10 max-w-4xl mx-auto text-center px-6">
        <h1 className="[display-class]">Headline</h1>
        <p className="[body-class] mt-6">Subheadline</p>
        <div className="flex gap-4 justify-center mt-8">
          <PrimaryCTA />
          <SecondaryCTA />
        </div>
      </div>
    </section>
  );
}`,
    description: 'Animated hero with SVG parametric shapes + Canvas 2D particles (NOT React Three Fiber)',
  },
  asymmetric: {
    structure: `<section className="min-h-screen max-w-7xl mx-auto px-6 grid grid-cols-12 gap-4 items-center">
  <div className="col-span-12 md:col-span-7 md:col-start-1">
    <h1 className="[display-class]">Big editorial headline</h1>
  </div>
  <div className="col-span-12 md:col-span-4 md:col-start-9 mt-8 md:mt-0">
    <p className="[body-class]">Supporting text offset from main column</p>
    <PrimaryCTA />
  </div>
</section>`,
    description: 'Asymmetric editorial layout',
  },
  terminal: {
    structure: `<section className="min-h-screen flex items-center justify-center bg-zinc-950 px-6">
  <div className="max-w-3xl w-full">
    <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden font-mono">
      <div className="flex items-center gap-2 px-4 py-3 bg-zinc-800 border-b border-zinc-700">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <div className="w-3 h-3 rounded-full bg-green-500" />
      </div>
      <div className="p-6 text-sm">
        <p className="text-green-400">$ npx {productName}</p>
        <p className="text-zinc-400 mt-2">{tagline}</p>
      </div>
    </div>
    <h1 className="[h1-class] text-center mt-12">Headline</h1>
  </div>
</section>`,
    description: 'Terminal-style hero (perfect for dev tools)',
  },
};

export const ICON_TOKENS: Record<IconStyle, {
  library: string;
  npmPackage: string;
  usage: string;
}> = {
  outline: {
    library: 'Lucide React',
    npmPackage: 'lucide-react',
    usage: 'import { Zap, Shield } from "lucide-react"; <Zap className="h-5 w-5" />',
  },
  solid: {
    library: 'Heroicons (solid)',
    npmPackage: '@heroicons/react',
    usage: 'import { BoltIcon } from "@heroicons/react/24/solid"; <BoltIcon className="h-5 w-5" />',
  },
  duotone: {
    library: 'Phosphor (duotone)',
    npmPackage: '@phosphor-icons/react',
    usage: 'import { Lightning } from "@phosphor-icons/react"; <Lightning weight="duotone" size={20} />',
  },
  'hand-drawn': {
    library: 'Custom SVG or Iconoir',
    npmPackage: 'iconoir-react',
    usage: 'import { Flash } from "iconoir-react"; <Flash width={20} height={20} strokeWidth={1.5} />',
  },
  '3d': {
    library: '3D icon set (images)',
    npmPackage: '',
    usage: 'Use static 3D icon PNGs from /public/icons/3d/*.png with <Image />',
  },
};

// ============================================================================
// Meta-style maps (high-level style → suggested tokens)
// ============================================================================

/**
 * Each design style has signature characteristics that should
 * influence multiple tokens at once.
 */
export const STYLE_META: Record<DesignStyle, {
  tagline: string;
  characteristics: string[];
  avoid: string[];
}> = {
  'minimalist-modern': {
    tagline: 'Linear, Vercel, Stripe-inspired',
    characteristics: [
      'Generous whitespace',
      'Sans-serif typography',
      'Limited color palette (1 accent + grayscale)',
      'Subtle shadows and borders',
      'Understated animations',
    ],
    avoid: ['Gradients overload', 'Decorative illustrations', 'Multiple fonts'],
  },
  'bold-editorial': {
    tagline: 'Apple, NYT-inspired',
    characteristics: [
      'Large display typography',
      'Strong hierarchy',
      'Mixed serif + sans',
      'High contrast',
      'Asymmetric grids',
    ],
    avoid: ['Generic SaaS layouts', 'Small type'],
  },
  glassmorphism: {
    tagline: 'Apple visionOS, frosted glass aesthetic',
    characteristics: [
      'Transparent layered surfaces with backdrop-blur',
      'Subtle borders on glass elements',
      'Vibrant background gradients showing through glass',
      'Depth via blur + shadow combinations',
      'Light theme with colorful accents',
    ],
    avoid: ['Flat solid backgrounds', 'Heavy dark mode', 'Sharp corners'],
  },
  'neo-brutalist': {
    tagline: 'Gumroad, Figma community-inspired',
    characteristics: [
      'Thick black borders (2-4px)',
      'Hard offset shadows (no blur)',
      'Saturated, bold colors',
      'Sharp corners (rounded-none)',
      'Chunky typography',
    ],
    avoid: ['Soft shadows', 'Gradients', 'Subtle colors'],
  },
  'bento-grid': {
    tagline: 'Apple product pages-inspired',
    characteristics: [
      'Asymmetric grid of cards',
      'Each card has a distinct purpose',
      'Mix of text, image, and interactive cards',
      'Rounded-2xl or rounded-3xl corners',
      'Soft backgrounds',
    ],
    avoid: ['Uniform grids', 'Boring alignment'],
  },
  retro: {
    tagline: 'Y2K / 90s-00s aesthetic',
    characteristics: [
      'Chrome gradients',
      'Pixel fonts or retro serif',
      'Neon accent colors',
      'Grid/starfield backgrounds',
      'Marquee animations',
    ],
    avoid: ['Ultra-modern sans', 'Flat design'],
  },
  cyberpunk: {
    tagline: 'Neon, monospace, terminal aesthetic',
    characteristics: [
      'Dark theme (black/near-black background)',
      'Neon accent colors (cyan, magenta, green)',
      'Monospace typography',
      'Glitch effects',
      'Grid patterns, scanlines',
    ],
    avoid: ['Light themes', 'Serif fonts', 'Soft pastels'],
  },
  organic: {
    tagline: 'Soft, pastel, hand-drawn feel',
    characteristics: [
      'Pastel color palette',
      'Soft rounded corners (rounded-3xl)',
      'Hand-drawn or organic illustrations',
      'Warm typography (humanist sans)',
      'Soft blob backgrounds',
    ],
    avoid: ['Sharp corners', 'Saturated colors', 'Technical typography'],
  },
  corporate: {
    tagline: 'Professional, enterprise, banking',
    characteristics: [
      'Conservative color palette (blues, grays)',
      'Classic typography',
      'Structured layouts',
      'Data-focused',
      'Formal tone',
    ],
    avoid: ['Playful elements', 'Neon colors', 'Heavy animations'],
  },
  playful: {
    tagline: 'Duolingo-style illustrated',
    characteristics: [
      'Rounded friendly typography',
      '2D illustrations (custom or Undraw)',
      'Vibrant colors',
      'Playful micro-interactions',
      'Cartoon-style hero',
    ],
    avoid: ['Serious corporate tone', 'Stock photography'],
  },
  luxury: {
    tagline: 'Premium, high-end, editorial',
    characteristics: [
      'Elegant serif typography',
      'Monochromatic or jewel tones',
      'High contrast',
      'Generous whitespace',
      'Minimal, considered elements',
    ],
    avoid: ['Saturated bright colors', 'Cartoon illustrations', 'Tech aesthetic'],
  },
  custom: {
    tagline: 'Custom style (user-described)',
    characteristics: ['User will specify'],
    avoid: [],
  },
};

// ============================================================================
// Consolidated resolver
// ============================================================================

export interface ResolvedDesignTokens {
  style: typeof STYLE_META[DesignStyle];
  radius: typeof RADIUS_TOKENS[BorderRadiusStyle];
  shadow: typeof SHADOW_TOKENS[ShadowStyle];
  spacing: typeof SPACING_TOKENS[LayoutDensity];
  background: typeof BACKGROUND_TOKENS[BackgroundStyle];
  typography: typeof TYPOGRAPHY_TOKENS[TypographyStyle];
  typeScale: typeof TYPE_SCALE_TOKENS[TypeScale];
  button: typeof BUTTON_TOKENS[ButtonStyle];
  card: string;
  animation: typeof ANIMATION_TOKENS[AnimationLevel];
  heroLayout: typeof HERO_LAYOUT_TOKENS[HeroLayout];
  icon: typeof ICON_TOKENS[IconStyle];
}

/**
 * Resolves all design choices into concrete tokens in one pass.
 */
export function resolveDesignTokens(design: DesignConfig): ResolvedDesignTokens {
  return {
    style: STYLE_META[design.style],
    radius: RADIUS_TOKENS[design.borderRadius],
    shadow: SHADOW_TOKENS[design.shadow],
    spacing: SPACING_TOKENS[design.layoutDensity],
    background: BACKGROUND_TOKENS[design.background],
    typography: TYPOGRAPHY_TOKENS[design.typography],
    typeScale: TYPE_SCALE_TOKENS[design.typeScale],
    button: BUTTON_TOKENS[design.buttonStyle],
    card: getCardClasses(design.componentStyle, design.borderRadius),
    animation: ANIMATION_TOKENS[design.animation],
    heroLayout: HERO_LAYOUT_TOKENS[design.heroLayout],
    icon: ICON_TOKENS[design.iconStyle],
  };
}
