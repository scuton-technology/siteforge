/**
 * Phase 3 — Design Language
 *
 * The most critical phase. Every choice here becomes a design token
 * in the generated CLAUDE.md, which directly shapes what Claude Code builds.
 */

import { select, checkbox, input } from '@inquirer/prompts';
import chalk from 'chalk';
import type {
  DesignConfig,
  DesignStyle,
  Mood,
  LayoutDensity,
  BorderRadiusStyle,
  ShadowStyle,
  BackgroundStyle,
  PaletteMode,
  ThemeMode,
  TypographyStyle,
  TypeScale,
  ComponentStyle,
  ButtonStyle,
  IconStyle,
  ImageStyle,
  AnimationLevel,
  HeroLayout,
  BrainstormContext,
  SiteforgeConfig,
} from '../types/config.js';

export interface DesignQuestionOptions {
  brainstorm: BrainstormContext | null;
  defaults: Partial<SiteforgeConfig>;
  skip: boolean;
}

export async function askDesign(
  options: DesignQuestionOptions
): Promise<DesignConfig> {
  // TODO: use options.brainstorm/defaults to pre-fill prompts
  void options;
  console.log('\n' + chalk.bold.magenta('🎨  Phase 3 — Design Language'));
  console.log(
    chalk.dim(
      '   Every choice here becomes a design token in CLAUDE.md.\n'
    )
  );

  const style = (await select({
    message: 'Design style (closest match):',
    choices: [
      { name: 'Minimalist Modern  — Linear, Vercel, Stripe', value: 'minimalist-modern' },
      { name: 'Bold & Editorial   — Apple, NYT', value: 'bold-editorial' },
      { name: 'Glassmorphism      — Apple visionOS', value: 'glassmorphism' },
      { name: 'Neo-Brutalist      — Sharp edges, bold colors', value: 'neo-brutalist' },
      { name: 'Bento Grid         — Apple-style asymmetric cards', value: 'bento-grid' },
      { name: 'Retro / Y2K        — 90s/00s vibe', value: 'retro' },
      { name: 'Cyberpunk / Tech   — Neon, monospace, terminal', value: 'cyberpunk' },
      { name: 'Organic / Soft     — Pastel, hand-drawn feel', value: 'organic' },
      { name: 'Corporate Classic  — Professional, safe, banking', value: 'corporate' },
      { name: 'Playful            — Duolingo-style illustrated', value: 'playful' },
      { name: 'Luxury / Premium   — Golden ratio, serif, contrast', value: 'luxury' },
      { name: 'Custom             — Describe in your own words', value: 'custom' },
    ],
    default: 'minimalist-modern',
  })) as DesignStyle;

  const referenceInput = await input({
    message: 'Reference sites (comma-separated URLs, optional):',
    default: '',
  });
  const referenceSites = referenceInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const mood = (await checkbox({
    message: 'Mood (pick up to 3):',
    choices: [
      { name: 'Professional', value: 'professional' },
      { name: 'Trustworthy', value: 'trustworthy' },
      { name: 'Modern', value: 'modern' },
      { name: 'Playful', value: 'playful' },
      { name: 'Luxurious', value: 'luxurious' },
      { name: 'Technical', value: 'technical' },
      { name: 'Energetic', value: 'energetic' },
      { name: 'Warm', value: 'warm' },
      { name: 'Nostalgic', value: 'nostalgic' },
      { name: 'Bold', value: 'bold' },
      { name: 'Calm', value: 'calm' },
      { name: 'Mysterious', value: 'mysterious' },
    ],
    required: true,
    validate: (choices) =>
      choices.length <= 3 || 'Pick at most 3 moods',
  })) as Mood[];

  const layoutDensity = (await select({
    message: 'Layout density:',
    choices: [
      { name: 'Spacious   (py-24, gap-12)', value: 'spacious' },
      { name: 'Balanced   (py-16, gap-8)', value: 'balanced' },
      { name: 'Dense      (py-8, gap-4)', value: 'dense' },
    ],
    default: 'spacious',
  })) as LayoutDensity;

  const borderRadius = (await select({
    message: 'Border radius style:',
    choices: [
      { name: 'Sharp      rounded-none', value: 'sharp' },
      { name: 'Subtle     rounded-md', value: 'subtle' },
      { name: 'Rounded    rounded-xl', value: 'rounded' },
      { name: 'Pill       rounded-full', value: 'pill' },
    ],
    default: 'rounded',
  })) as BorderRadiusStyle;

  const shadow = (await select({
    message: 'Shadow style:',
    choices: [
      { name: 'None       no shadows, flat', value: 'none' },
      { name: 'Soft       shadow-lg shadow-primary/10', value: 'soft' },
      { name: 'Hard       offset shadow (brutalist)', value: 'hard' },
      { name: 'Neon/Glow  colored glow effect', value: 'neon' },
      { name: 'Layered    multi-layer depth', value: 'layered' },
    ],
    default: 'soft',
  })) as ShadowStyle;

  const background = (await select({
    message: 'Background style:',
    choices: [
      { name: 'Solid            single color', value: 'solid' },
      { name: 'Subtle gradient  soft color shift', value: 'subtle-gradient' },
      { name: 'Mesh gradient    multi-color mesh', value: 'mesh-gradient' },
      { name: 'Animated         animated blobs/gradient', value: 'animated' },
      { name: 'Grid / Dots      pattern background', value: 'grid' },
      { name: 'Noise texture    film grain', value: 'noise' },
    ],
    default: 'solid',
  })) as BackgroundStyle;

  const primaryColor = await input({
    message: 'Primary color (hex):',
    default: '#6366f1',
    validate: (v) =>
      /^#[0-9a-fA-F]{6}$/.test(v) || 'Enter a valid hex color like #6366f1',
  });

  const paletteMode = (await select({
    message: 'Color palette mode:',
    choices: [
      { name: 'Single accent   accent + gray scale', value: 'single-accent' },
      { name: 'Dual tone       primary + secondary', value: 'dual-tone' },
      { name: 'Triadic         3-color harmony', value: 'triadic' },
      { name: 'Monochromatic   shades of one color', value: 'monochromatic' },
    ],
    default: 'single-accent',
  })) as PaletteMode;

  const theme = (await select({
    message: 'Theme mode:',
    choices: [
      { name: 'Light only', value: 'light' },
      { name: 'Dark only', value: 'dark' },
      { name: 'Both (with toggle)', value: 'both' },
      { name: 'System (OS preference)', value: 'system' },
    ],
    default: 'system',
  })) as ThemeMode;

  const typography = (await select({
    message: 'Typography style:',
    choices: [
      { name: 'Modern Sans       Inter, Geist, Manrope', value: 'modern-sans' },
      { name: 'Geometric Sans    Poppins, DM Sans, Outfit', value: 'geometric-sans' },
      { name: 'Humanist Sans     Figtree, Nunito', value: 'humanist-sans' },
      { name: 'Classic Serif     Playfair, Lora', value: 'classic-serif' },
      { name: 'Modern Serif      Instrument, Fraunces', value: 'modern-serif' },
      { name: 'Mono / Tech       JetBrains, Geist Mono', value: 'mono' },
      { name: 'Mixed             serif heading + sans body', value: 'mixed' },
    ],
    default: 'modern-sans',
  })) as TypographyStyle;

  const typeScale = (await select({
    message: 'Type scale:',
    choices: [
      { name: 'Compact    smaller, info-dense', value: 'compact' },
      { name: 'Balanced   classic 1.25 ratio', value: 'balanced' },
      { name: 'Dramatic   large headings (editorial)', value: 'dramatic' },
    ],
    default: 'balanced',
  })) as TypeScale;

  const componentStyle = (await select({
    message: 'Component style:',
    choices: [
      { name: 'Flat           no shadows, clean', value: 'flat' },
      { name: 'Outlined       border-only separation', value: 'outlined' },
      { name: 'Soft filled    subtle background', value: 'soft-filled' },
      { name: 'Glass          transparent + blur', value: 'glass' },
      { name: 'Gradient       gradient fills', value: 'gradient' },
      { name: 'Raised         prominent shadow, 3D feel', value: 'raised' },
    ],
    default: 'flat',
  })) as ComponentStyle;

  const buttonStyle = (await select({
    message: 'Button style:',
    choices: [
      { name: 'Solid + pill', value: 'solid-pill' },
      { name: 'Solid + rounded', value: 'solid-rounded' },
      { name: 'Outlined', value: 'outlined' },
      { name: 'Gradient fill', value: 'gradient-fill' },
      { name: 'Glass / blur', value: 'glass' },
      { name: 'Neo-brutalist (offset shadow)', value: 'neo-brutalist' },
    ],
    default: 'solid-rounded',
  })) as ButtonStyle;

  const iconStyle = (await select({
    message: 'Icon style:',
    choices: [
      { name: 'Outline     stroke-based (Lucide, Heroicons)', value: 'outline' },
      { name: 'Solid       filled shapes', value: 'solid' },
      { name: 'Duotone     two-tone (Phosphor)', value: 'duotone' },
      { name: 'Hand-drawn  sloppy, organic', value: 'hand-drawn' },
      { name: '3D          isometric / 3D set', value: '3d' },
    ],
    default: 'outline',
  })) as IconStyle;

  const imageStyle = (await select({
    message: 'Image / visual style:',
    choices: [
      { name: 'Photography       real photos', value: 'photography' },
      { name: '3D renders        3D illustrations (Spline)', value: '3d-renders' },
      { name: '2D illustrations  flat illustrations', value: '2d-illustrations' },
      { name: 'Abstract shapes   blobs, gradients', value: 'abstract-shapes' },
      { name: 'Screenshots       product mockups', value: 'screenshots' },
      { name: 'None              typography + color only', value: 'none' },
    ],
    default: 'screenshots',
  })) as ImageStyle;

  const animation = (await select({
    message: 'Animation level:',
    choices: [
      { name: 'None      zero animations', value: 'none' },
      { name: 'Subtle    hover + fade only', value: 'subtle' },
      { name: 'Medium    scroll reveals (Framer Motion)', value: 'medium' },
      { name: 'Heavy     parallax, full motion (GSAP)', value: 'heavy' },
      { name: 'Showcase  Awwwards-level (WebGL, scroll-driven)', value: 'showcase' },
    ],
    default: 'medium',
  })) as AnimationLevel;

  const heroLayout = (await select({
    message: 'Hero section layout:',
    choices: [
      { name: 'Centered classic      headline + CTA in center', value: 'centered' },
      { name: 'Split                 text left, visual right', value: 'split' },
      { name: 'Fullscreen video      video background', value: 'fullscreen-video' },
      { name: 'Animated gradient     animated bg', value: 'animated-gradient' },
      { name: '3D hero               Spline/Three.js object', value: '3d' },
      { name: 'Asymmetric            editorial layout', value: 'asymmetric' },
      { name: 'Terminal / code       code block hero (dev tool)', value: 'terminal' },
    ],
    default: 'centered',
  })) as HeroLayout;

  return {
    style,
    referenceSites,
    mood,
    layoutDensity,
    borderRadius,
    shadow,
    background,
    primaryColor,
    paletteMode,
    theme,
    typography,
    typeScale,
    componentStyle,
    buttonStyle,
    iconStyle,
    iconLibrary: 'lucide',
    imageStyle,
    animation,
    heroLayout,
  };
}
