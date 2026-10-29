/**
 * Defaults Cascade
 *
 * Computes the default answer of every phase from, in increasing precedence:
 *
 *   regional defaults < preset < brainstorm.suggestedDefaults < user input
 *
 * "User input" means answers already given earlier in the flow (product
 * type, region, payment): the orchestrator re-resolves after those phases
 * so later defaults follow what the user actually chose — e.g. switching
 * the region to TR suggests Iyzico and adds the KVKK legal page.
 *
 * Pure: no prompts, no I/O, never mutates its inputs.
 */

import {
  getStyleDefaults,
  isCompatible,
  type CoherenceKey,
  type CoherentChoices,
} from '../generators/coherence.js';
import { getRegionalDefaults } from '../utils/regional-defaults.js';
import {
  MOODS,
  SECTION_KEYS,
  type AuthConfig,
  type BrainstormContext,
  type CmsConfig,
  type DatabaseConfig,
  type DefaultsLayer,
  type DeploymentConfig,
  type DeploymentTarget,
  type DesignConfig,
  type EmailConfig,
  type EmailProvider,
  type Framework,
  type I18nLibrary,
  type IconLibrary,
  type IconStyle,
  type LegalPage,
  type Mood,
  type PaymentConfig,
  type PaymentModel,
  type PaymentProvider,
  type PricingModel,
  type ProductType,
  type Region,
  type RegionalConfig,
  type SectionKey,
  type SeoConfig,
  type StackConfig,
} from '../types/config.js';

// ============================================================================
// Public types
// ============================================================================

export interface DefaultsAnswers {
  productType?: ProductType;
  regional?: RegionalConfig;
  payment?: PaymentConfig;
}

export interface DefaultsInput {
  /** Region detected from the system timezone (lowest-precedence layer) */
  detectedRegion: Region;
  preset: DefaultsLayer | null;
  brainstorm: BrainstormContext | null;
  /** Answers already given earlier in the flow (highest precedence) */
  answers?: DefaultsAnswers;
}

export interface ResolvedDefaults {
  productType: ProductType;
  framework: Framework;
  /** Design hints only (preset + brainstorm) — complete them with buildDesignDefaults() */
  design: Partial<DesignConfig>;
  sections: SectionKey[];
  regional: RegionalConfig;
  payment: PaymentConfig;
  auth: AuthConfig;
  database: DatabaseConfig;
  cms: CmsConfig;
  email: EmailConfig;
  seo: SeoConfig;
  deployment: DeploymentConfig;
  stack: Omit<StackConfig, 'framework'>;
  /** Region-based providers, used when the user switches a disabled feature on */
  suggestions: { payment: PaymentProvider; email: EmailProvider };
}

// ============================================================================
// Baselines
// ============================================================================

/** Coherent with the minimalist-modern style rules */
export const BASE_DESIGN: DesignConfig = {
  style: 'minimalist-modern',
  referenceSites: [],
  mood: ['professional', 'modern'],
  layoutDensity: 'spacious',
  borderRadius: 'rounded',
  shadow: 'soft',
  background: 'solid',
  primaryColor: '#6366f1',
  paletteMode: 'single-accent',
  theme: 'system',
  typography: 'modern-sans',
  typeScale: 'balanced',
  componentStyle: 'flat',
  buttonStyle: 'solid-rounded',
  iconStyle: 'outline',
  iconLibrary: 'lucide',
  imageStyle: 'screenshots',
  animation: 'medium',
  heroLayout: 'centered',
};

export const BASE_STACK: Omit<StackConfig, 'framework'> = {
  typescript: true,
  typescriptStrict: true,
  css: 'tailwind-shadcn',
  validation: 'zod',
  analytics: 'none',
  errorTracking: 'none',
  testing: 'none',
};

const DEFAULT_FRAMEWORK: Framework = 'nextjs';

const SECTIONS_BY_PRODUCT: Record<ProductType, SectionKey[]> = {
  saas: ['navigation', 'hero', 'features', 'how-it-works', 'pricing', 'testimonials', 'faq', 'footer'],
  landing: ['navigation', 'hero', 'features', 'testimonials', 'faq', 'newsletter', 'footer'],
  portfolio: ['navigation', 'hero', 'features', 'testimonials', 'footer'],
  blog: ['navigation', 'hero', 'blog-preview', 'newsletter', 'footer'],
  ecommerce: ['navigation', 'hero', 'features', 'testimonials', 'faq', 'newsletter', 'footer'],
  dashboard: ['navigation', 'hero', 'features', 'pricing', 'faq', 'footer'],
  custom: ['navigation', 'hero', 'features', 'faq', 'footer'],
};

/** Products that take payments out of the box */
const PAID_PRODUCTS: readonly ProductType[] = ['saas', 'ecommerce'];
/** Products that need user accounts out of the box */
const AUTH_PRODUCTS: readonly ProductType[] = ['dashboard'];
/** Targets where a Dockerfile is the deployment artifact */
const DOCKER_TARGETS: readonly DeploymentTarget[] = ['self-host-vps', 'docker'];

const PRICING_TO_PAYMENT_MODEL: Record<PricingModel, PaymentModel | null> = {
  free: null,
  freemium: 'subscription',
  subscription: 'subscription',
  'one-time': 'one-time',
  'usage-based': 'usage-based',
};

const ICON_LIBRARY_BY_STYLE: Record<IconStyle, IconLibrary> = {
  outline: 'lucide',
  solid: 'heroicons',
  duotone: 'phosphor',
  // Iconoir / image sets are not in the IconLibrary union
  'hand-drawn': 'none',
  '3d': 'none',
};

export const NO_PAYMENT: PaymentConfig = {
  enabled: false,
  provider: 'none',
  models: ['none'],
  generateWebhook: false,
  generateInvoice: false,
};

export const NO_AUTH: AuthConfig = { enabled: false, provider: 'none', methods: [] };

// ============================================================================
// Small derivation rules (shared with the phase modules)
// ============================================================================

/** next-intl is the only i18n library the CLAUDE.md generator documents */
export function i18nLibraryFor(languages: readonly string[]): I18nLibrary {
  return languages.length > 1 ? 'next-intl' : 'none';
}

/** The stored icon library that matches the icon style the generator renders */
export function iconLibraryFor(iconStyle: IconStyle): IconLibrary {
  return ICON_LIBRARY_BY_STYLE[iconStyle];
}

export function legalPagesFor(region: Region, paymentEnabled: boolean): LegalPage[] {
  return [
    'privacy',
    'terms',
    'cookies',
    ...(region === 'TR' ? (['kvkk'] as const) : []),
    ...(region === 'EU' ? (['gdpr'] as const) : []),
    ...(paymentEnabled ? (['refund'] as const) : []),
  ];
}

export function defaultPaymentModel(productType: ProductType): PaymentModel {
  return productType === 'saas' || productType === 'dashboard' ? 'subscription' : 'one-time';
}

export function suggestDatabase(auth: AuthConfig): DatabaseConfig['provider'] {
  if (!auth.enabled) return 'none';
  return auth.provider === 'supabase' ? 'supabase' : 'postgres-prisma';
}

export function dockerfileFor(target: DeploymentTarget): boolean {
  return DOCKER_TARGETS.includes(target);
}

/** Moods in canonical order, so prompt answers and defaults compare equal */
export function sortMoods(moods: readonly Mood[]): Mood[] {
  return MOODS.filter((mood) => moods.includes(mood));
}

export function sortSections(sections: readonly SectionKey[]): SectionKey[] {
  return SECTION_KEYS.filter((key) => sections.includes(key));
}

// ============================================================================
// Normalisers — keep each slice internally consistent after merging layers
// ============================================================================

function normalizeRegional(r: RegionalConfig, fallbackLanguages: string[]): RegionalConfig {
  const languages = [...new Set(r.languages.length > 0 ? r.languages : fallbackLanguages)];
  const defaultLanguage = languages.includes(r.defaultLanguage)
    ? r.defaultLanguage
    : (languages[0] ?? 'en');
  return { ...r, languages, defaultLanguage, i18nLibrary: i18nLibraryFor(languages) };
}

function normalizePayment(
  p: PaymentConfig,
  productType: ProductType,
  suggested: PaymentProvider
): PaymentConfig {
  if (!p.enabled) return { ...NO_PAYMENT };
  const models = p.models.filter((m) => m !== 'none');
  return {
    ...p,
    provider: p.provider === 'none' ? suggested : p.provider,
    models: models.length > 0 ? models : [defaultPaymentModel(productType)],
  };
}

function normalizeAuth(a: AuthConfig): AuthConfig {
  if (!a.enabled) return { ...NO_AUTH };
  return {
    enabled: true,
    provider: a.provider === 'none' ? 'nextauth' : a.provider,
    methods: a.methods.length > 0 ? a.methods : ['email-password'],
  };
}

function normalizeEmail(e: EmailConfig): EmailConfig {
  if (e.provider === 'none') return { ...e, templateEngine: 'none' };
  return e.templateEngine === 'none' ? { ...e, templateEngine: 'react-email' } : e;
}

function normalizeSeo(s: SeoConfig): SeoConfig {
  return s.package === 'none' ? { ...s, dynamicOgImage: false, structuredData: false } : s;
}

// ============================================================================
// Brainstorm → defaults layer
// ============================================================================

/** Drops `undefined` values so the object can be spread over another layer */
function defined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined)
  ) as Partial<T>;
}

/** `undefined` for an empty slice, so empty slices never override anything */
function nonEmpty<T extends object>(obj: Partial<T>): Partial<T> | undefined {
  return Object.keys(obj).length > 0 ? obj : undefined;
}

function brainstormPayment(b: BrainstormContext): Partial<PaymentConfig> {
  const sd = b.suggestedDefaults ?? {};
  const isFree = b.pricingModel === 'free' && sd.payment === undefined;
  if (sd.payment === 'none' || sd.paymentModel === 'none' || isFree) {
    return { enabled: false };
  }
  const model = sd.paymentModel ?? PRICING_TO_PAYMENT_MODEL[b.pricingModel];
  return defined({
    enabled: sd.payment !== undefined ? true : undefined,
    provider: sd.payment,
    models: model ? [model] : undefined,
  });
}

function brainstormAuth(b: BrainstormContext): Partial<AuthConfig> {
  const auth = b.suggestedDefaults?.auth;
  if (auth === undefined) return {};
  return auth === 'none' ? { enabled: false } : { enabled: true, provider: auth };
}

/** Maps brainstorm.json (schema field names) onto a config-shaped layer */
export function brainstormLayer(b: BrainstormContext): DefaultsLayer {
  const sd = b.suggestedDefaults ?? {};
  return defined<DefaultsLayer>({
    productType: b.productType,
    regional: nonEmpty(
      defined({
        region: sd.region,
        currency: sd.currency,
        languages: sd.languages,
        defaultLanguage: sd.defaultLanguage,
      })
    ),
    payment: nonEmpty(brainstormPayment(b)),
    auth: nonEmpty(brainstormAuth(b)),
    database: sd.database ? { provider: sd.database } : undefined,
    cms: sd.cms ? { provider: sd.cms } : undefined,
    email: sd.email ? { provider: sd.email } : undefined,
    deployment: sd.deployment ? { target: sd.deployment } : undefined,
    sections: sd.sections,
    design: nonEmpty(
      defined({
        style: sd.style,
        mood: sd.mood,
        layoutDensity: sd.layoutDensity,
        borderRadius: sd.borderRadius,
        shadow: sd.shadowStyle,
        background: sd.background,
        primaryColor: sd.primaryColor,
        theme: sd.theme,
        typography: sd.typography,
        animation: sd.animation,
        heroLayout: sd.heroLayout,
      })
    ),
  });
}

// ============================================================================
// Resolver
// ============================================================================

export function resolveDefaults(input: DefaultsInput): ResolvedDefaults {
  const answers = input.answers ?? {};
  const preset = input.preset ?? {};
  const brainstorm = input.brainstorm ? brainstormLayer(input.brainstorm) : {};

  const productType =
    answers.productType ?? brainstorm.productType ?? preset.productType ?? 'saas';

  // Region-specific suggestions follow the highest-precedence region
  const region =
    answers.regional?.region ??
    brainstorm.regional?.region ??
    preset.regional?.region ??
    input.detectedRegion;
  const regionDefaults = getRegionalDefaults(region);
  const suggestions = {
    payment: regionDefaults.suggestedPayment,
    email: regionDefaults.suggestedEmail,
  };

  const regional =
    answers.regional ??
    normalizeRegional(
      { ...regionDefaults.regional, ...preset.regional, ...brainstorm.regional },
      regionDefaults.regional.languages
    );

  // Baselines carry "when enabled" values so a layer that only flips
  // `enabled: true` still ends up with a usable provider/model.
  const payment =
    answers.payment ??
    normalizePayment(
      {
        enabled: PAID_PRODUCTS.includes(productType),
        provider: suggestions.payment,
        models: [defaultPaymentModel(productType)],
        generateWebhook: true,
        generateInvoice: false,
        ...preset.payment,
        ...brainstorm.payment,
      },
      productType,
      suggestions.payment
    );

  const auth = normalizeAuth({
    enabled: AUTH_PRODUCTS.includes(productType),
    provider: 'nextauth',
    methods: ['email-password'],
    ...preset.auth,
    ...brainstorm.auth,
  });

  const database: DatabaseConfig = {
    provider: suggestDatabase(auth),
    ...preset.database,
    ...brainstorm.database,
  };

  const cms: CmsConfig = {
    provider: productType === 'blog' ? 'mdx' : 'hardcoded',
    ...preset.cms,
    ...brainstorm.cms,
  };

  const email = normalizeEmail({
    provider: suggestions.email,
    templateEngine: 'react-email',
    formSystem: 'react-hook-form-zod',
    ...preset.email,
    ...brainstorm.email,
  });

  const seo = normalizeSeo({
    package: 'full',
    dynamicOgImage: true,
    structuredData: true,
    legalPages: legalPagesFor(regional.region, payment.enabled),
    cookieBanner: true,
    ...preset.seo,
  });

  const target =
    brainstorm.deployment?.target ??
    preset.deployment?.target ??
    regionDefaults.suggestedDeployment;
  const deployment: DeploymentConfig = {
    target,
    generateDockerfile: dockerfileFor(target),
    cicd: 'github-actions',
    generateEnvExample: true,
    ...preset.deployment,
    ...brainstorm.deployment,
  };

  const { framework = DEFAULT_FRAMEWORK, ...presetStack } = preset.stack ?? {};

  const result: ResolvedDefaults = {
    productType,
    framework,
    design: { ...preset.design, ...brainstorm.design },
    sections: sortSections(
      brainstorm.sections ?? preset.sections ?? SECTIONS_BY_PRODUCT[productType]
    ),
    regional,
    payment,
    auth,
    database,
    cms,
    email,
    seo,
    deployment,
    stack: { ...BASE_STACK, ...presetStack },
    suggestions,
  };

  // Layers share arrays with the preset/brainstorm objects — hand out copies
  return structuredClone(result);
}

// ============================================================================
// Design defaults
// ============================================================================

/**
 * Completes design hints into a full DesignConfig.
 *
 * Sub-choices governed by the coherence rules (component, button,
 * background, shadow, radius) keep a hinted value only if it fits the
 * style; otherwise they fall back to the style's own defaults. Defaults
 * are therefore never incoherent — only explicit user picks can conflict,
 * and those are reported by the coherence resolver in CLAUDE.md.
 */
export function buildDesignDefaults(hints: Partial<DesignConfig>): DesignConfig {
  const style = hints.style ?? BASE_DESIGN.style;
  const styleDefaults = getStyleDefaults(style);
  const hinted: Partial<CoherentChoices> = hints;
  const coherent = <K extends CoherenceKey>(key: K): CoherentChoices[K] => {
    const candidate = hinted[key];
    return candidate !== undefined && isCompatible(style, key, candidate)
      ? candidate
      : styleDefaults[key];
  };

  const { secondaryColor, ...merged } = { ...BASE_DESIGN, ...hints, style };

  return {
    ...merged,
    referenceSites: [...merged.referenceSites],
    mood: sortMoods(merged.mood),
    componentStyle: coherent('componentStyle'),
    buttonStyle: coherent('buttonStyle'),
    background: coherent('background'),
    shadow: coherent('shadow'),
    borderRadius: coherent('borderRadius'),
    iconLibrary: iconLibraryFor(merged.iconStyle),
    // The generator only renders a secondary color for dual-tone palettes
    ...(merged.paletteMode === 'dual-tone' && secondaryColor ? { secondaryColor } : {}),
  };
}
