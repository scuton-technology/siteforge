/**
 * Phase 3 — Design Language
 *
 * The most critical phase. Every choice here becomes a design token
 * in the generated CLAUDE.md, which directly shapes what Claude Code builds.
 *
 * Defaults come from preset/brainstorm hints (see defaults.ts). Once the
 * user picks a style, the defaults of the coherence-governed sub-choices
 * (component, button, background, shadow, radius) follow that style, so
 * pressing Enter never produces a conflicting combination.
 */

import { select, checkbox, input } from '@inquirer/prompts';
import chalk from 'chalk';
import { resolveCoherence } from '../generators/coherence.js';
import { triadicColors } from '../generators/palette.js';
import { HEX_COLOR_PATTERN } from '../utils/config-schema.js';
import { buildDesignDefaults, iconLibraryFor, sortMoods } from './defaults.js';
import { printWarning } from './ui.js';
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
} from '../types/config.js';

export interface DesignQuestionOptions {
  /** Design hints from preset/brainstorm, or a full design when upgrading */
  defaults: Partial<DesignConfig>;
  skip: boolean;
}

const MAX_MOODS = 3;

const MOOD_CHOICES: Array<{ name: string; value: Mood }> = [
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
];

const validateHex = (value: string): true | string =>
  HEX_COLOR_PATTERN.test(value) || 'Enter a valid hex color like #6366f1';

export async function askDesign(options: DesignQuestionOptions): Promise<DesignConfig> {
  if (options.skip) return buildDesignDefaults(options.defaults);

  console.log('\n' + chalk.bold.magenta('🎨  Phase 3 — Design Language'));
  console.log(
    chalk.dim(
      '   Every choice here becomes a design token in CLAUDE.md.\n'
    )
  );

  const style = await select<DesignStyle>({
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
      { name: 'Custom             — No style rules, any combination', value: 'custom' },
    ],
    default: options.defaults.style ?? buildDesignDefaults({}).style,
  });

  // From here on, defaults follow the chosen style
  const d = buildDesignDefaults({ ...options.defaults, style });

  const referenceInput = await input({
    message: 'Reference sites (comma-separated URLs, optional):',
    default: d.referenceSites.join(', '),
  });
  const referenceSites = referenceInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const mood = await checkbox<Mood>({
    message: `Mood (pick up to ${MAX_MOODS}):`,
    choices: MOOD_CHOICES.map((c) => ({ ...c, checked: d.mood.includes(c.value) })),
    required: true,
    validate: (choices) =>
      choices.length <= MAX_MOODS || `Pick at most ${MAX_MOODS} moods`,
  });

  const layoutDensity = await select<LayoutDensity>({
    message: 'Layout density:',
    choices: [
      { name: 'Spacious   (py-24, gap-12)', value: 'spacious' },
      { name: 'Balanced   (py-16, gap-8)', value: 'balanced' },
      { name: 'Dense      (py-8, gap-4)', value: 'dense' },
    ],
    default: d.layoutDensity,
  });

  const borderRadius = await select<BorderRadiusStyle>({
    message: 'Border radius style:',
    choices: [
      { name: 'Sharp      rounded-none', value: 'sharp' },
      { name: 'Subtle     rounded-md', value: 'subtle' },
      { name: 'Rounded    rounded-xl', value: 'rounded' },
      { name: 'Pill       rounded-full', value: 'pill' },
    ],
    default: d.borderRadius,
  });

  const shadow = await select<ShadowStyle>({
    message: 'Shadow style:',
    choices: [
      { name: 'None       no shadows, flat', value: 'none' },
      { name: 'Soft       shadow-lg shadow-primary/10', value: 'soft' },
      { name: 'Hard       offset shadow (brutalist)', value: 'hard' },
      { name: 'Neon/Glow  colored glow effect', value: 'neon' },
      { name: 'Layered    multi-layer depth', value: 'layered' },
    ],
    default: d.shadow,
  });

  const background = await select<BackgroundStyle>({
    message: 'Background style:',
    choices: [
      { name: 'Solid            single color', value: 'solid' },
      { name: 'Subtle gradient  soft color shift', value: 'subtle-gradient' },
      { name: 'Mesh gradient    multi-color mesh', value: 'mesh-gradient' },
      { name: 'Animated         animated blobs/gradient', value: 'animated' },
      { name: 'Grid / Dots      pattern background', value: 'grid' },
      { name: 'Noise texture    film grain', value: 'noise' },
    ],
    default: d.background,
  });

  const primaryColor = await input({
    message: 'Primary color (hex):',
    default: d.primaryColor,
    validate: validateHex,
  });

  // 'from-brand-image' is not offered: the generator has no palette for it
  const paletteMode = await select<PaletteMode>({
    message: 'Color palette mode:',
    choices: [
      { name: 'Single accent   accent + gray scale', value: 'single-accent' },
      { name: 'Dual tone       primary + secondary', value: 'dual-tone' },
      { name: 'Triadic         3-color harmony', value: 'triadic' },
      { name: 'Monochromatic   shades of one color', value: 'monochromatic' },
    ],
    default: d.paletteMode,
  });

  const secondaryColor =
    paletteMode === 'dual-tone'
      ? await input({
          message: 'Secondary color (hex):',
          default: options.defaults.secondaryColor ?? triadicColors(primaryColor)[0],
          validate: validateHex,
        })
      : undefined;

  const theme = await select<ThemeMode>({
    message: 'Theme mode:',
    choices: [
      { name: 'Light only', value: 'light' },
      { name: 'Dark only', value: 'dark' },
      { name: 'Both (with toggle)', value: 'both' },
      { name: 'System (OS preference)', value: 'system' },
    ],
    default: d.theme,
  });

  // 'custom' is not offered: the generator has no font setup for it
  const typography = await select<TypographyStyle>({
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
    default: d.typography,
  });

  const typeScale = await select<TypeScale>({
    message: 'Type scale:',
    choices: [
      { name: 'Compact    smaller, info-dense', value: 'compact' },
      { name: 'Balanced   classic 1.25 ratio', value: 'balanced' },
      { name: 'Dramatic   large headings (editorial)', value: 'dramatic' },
    ],
    default: d.typeScale,
  });

  const componentStyle = await select<ComponentStyle>({
    message: 'Component style:',
    choices: [
      { name: 'Flat           no shadows, clean', value: 'flat' },
      { name: 'Outlined       border-only separation', value: 'outlined' },
      { name: 'Soft filled    subtle background', value: 'soft-filled' },
      { name: 'Glass          transparent + blur', value: 'glass' },
      { name: 'Gradient       gradient fills', value: 'gradient' },
      { name: 'Raised         prominent shadow, 3D feel', value: 'raised' },
    ],
    default: d.componentStyle,
  });

  const buttonStyle = await select<ButtonStyle>({
    message: 'Button style:',
    choices: [
      { name: 'Solid + pill', value: 'solid-pill' },
      { name: 'Solid + rounded', value: 'solid-rounded' },
      { name: 'Outlined', value: 'outlined' },
      { name: 'Gradient fill', value: 'gradient-fill' },
      { name: 'Glass / blur', value: 'glass' },
      { name: 'Neo-brutalist (offset shadow)', value: 'neo-brutalist' },
    ],
    default: d.buttonStyle,
  });

  const iconStyle = await select<IconStyle>({
    message: 'Icon style:',
    choices: [
      { name: 'Outline     stroke-based (Lucide)', value: 'outline' },
      { name: 'Solid       filled shapes (Heroicons)', value: 'solid' },
      { name: 'Duotone     two-tone (Phosphor)', value: 'duotone' },
      { name: 'Hand-drawn  sloppy, organic (Iconoir)', value: 'hand-drawn' },
      { name: '3D          isometric / 3D image set', value: '3d' },
    ],
    default: d.iconStyle,
  });

  const imageStyle = await select<ImageStyle>({
    message: 'Image / visual style:',
    choices: [
      { name: 'Photography       real photos', value: 'photography' },
      { name: '3D renders        3D illustrations (Spline)', value: '3d-renders' },
      { name: '2D illustrations  flat illustrations', value: '2d-illustrations' },
      { name: 'Abstract shapes   blobs, gradients', value: 'abstract-shapes' },
      { name: 'Screenshots       product mockups', value: 'screenshots' },
      { name: 'None              typography + color only', value: 'none' },
    ],
    default: d.imageStyle,
  });

  const animation = await select<AnimationLevel>({
    message: 'Animation level:',
    choices: [
      { name: 'None      zero animations', value: 'none' },
      { name: 'Subtle    hover + fade only', value: 'subtle' },
      { name: 'Medium    scroll reveals (Framer Motion)', value: 'medium' },
      { name: 'Heavy     parallax, full motion (GSAP)', value: 'heavy' },
      { name: 'Showcase  Awwwards-level (SVG + Canvas 2D, scroll-driven)', value: 'showcase' },
    ],
    default: d.animation,
  });

  const heroLayout = await select<HeroLayout>({
    message: 'Hero section layout:',
    choices: [
      { name: 'Centered classic      headline + CTA in center', value: 'centered' },
      { name: 'Split                 text left, visual right', value: 'split' },
      { name: 'Fullscreen video      video background', value: 'fullscreen-video' },
      { name: 'Animated gradient     animated bg', value: 'animated-gradient' },
      { name: '3D hero               animated SVG + Canvas 2D (no R3F)', value: '3d' },
      { name: 'Asymmetric            editorial layout', value: 'asymmetric' },
      { name: 'Terminal / code       code block hero (dev tool)', value: 'terminal' },
    ],
    default: d.heroLayout,
  });

  const design: DesignConfig = {
    style,
    referenceSites,
    mood: sortMoods(mood),
    layoutDensity,
    borderRadius,
    shadow,
    background,
    primaryColor,
    ...(secondaryColor ? { secondaryColor } : {}),
    paletteMode,
    theme,
    typography,
    typeScale,
    componentStyle,
    buttonStyle,
    iconStyle,
    iconLibrary: iconLibraryFor(iconStyle),
    imageStyle,
    animation,
    heroLayout,
  };

  // Tell the user now, not only in CLAUDE.md, when picks contradict the style
  for (const warning of resolveCoherence(design).warnings) {
    printWarning(`${warning} (applied in CLAUDE.md)`);
  }

  return design;
}
