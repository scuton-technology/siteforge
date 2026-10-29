/**
 * Runtime validation for files siteforge reads from disk
 *
 * `.siteforge.json` (read by `siteforge upgrade`) and
 * `.siteforge/brainstorm.json` (written by Claude Code, so untrusted)
 * are validated here instead of being blindly cast. The Zod schemas are
 * built from the same const arrays as the TypeScript types and are
 * annotated with those types, so the two cannot drift apart silently.
 */

import { z } from 'zod';
import {
  ANALYTICS_OPTIONS,
  ANIMATION_LEVELS,
  AUTH_METHODS,
  AUTH_PROVIDERS,
  BACKGROUND_STYLES,
  BORDER_RADIUS_STYLES,
  BUTTON_STYLES,
  CICD_OPTIONS,
  CMS_PROVIDERS,
  COMPONENT_STYLES,
  CSS_SOLUTIONS,
  CURRENCIES,
  DATABASE_PROVIDERS,
  DEPLOYMENT_TARGETS,
  DESIGN_STYLES,
  EMAIL_PROVIDERS,
  EMAIL_TEMPLATE_ENGINES,
  ERROR_TRACKING_OPTIONS,
  FORM_SYSTEMS,
  FRAMEWORKS,
  HERO_LAYOUTS,
  I18N_LIBRARIES,
  ICON_LIBRARIES,
  ICON_STYLES,
  IMAGE_STYLES,
  LAYOUT_DENSITIES,
  LEGAL_PAGES,
  MOODS,
  PALETTE_MODES,
  PAYMENT_MODELS,
  PAYMENT_PROVIDERS,
  PRICING_MODELS,
  PRODUCT_TYPES,
  REGIONS,
  SECTION_KEYS,
  SEO_PACKAGES,
  SHADOW_STYLES,
  TESTING_OPTIONS,
  THEME_MODES,
  TYPE_SCALES,
  TYPOGRAPHY_STYLES,
  VALIDATION_LIBS,
  type BrainstormContext,
  type SiteforgeConfig,
} from '../types/config.js';

export const HEX_COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;
/** ISO 639 language code with an optional region/script subtag (en, az, pt-BR, zh-Hant) */
export const LANGUAGE_CODE_PATTERN = /^[a-z]{2,3}(-[A-Za-z]{2,4})?$/;

const hexColor = z.string().regex(HEX_COLOR_PATTERN, 'must be a hex color like #6366f1');
const languageCode = z.string().regex(LANGUAGE_CODE_PATTERN, 'must be a language code like "en"');
const MAX_MOODS = 3;

// ============================================================================
// .siteforge.json
// ============================================================================

const regionalSchema = z
  .object({
    region: z.enum(REGIONS),
    currency: z.enum(CURRENCIES),
    languages: z.array(languageCode).min(1),
    defaultLanguage: languageCode,
    i18nLibrary: z.enum(I18N_LIBRARIES),
  })
  .refine((r) => r.languages.includes(r.defaultLanguage), {
    message: 'must be one of regional.languages',
    path: ['defaultLanguage'],
  });

const designSchema = z.object({
  style: z.enum(DESIGN_STYLES),
  referenceSites: z.array(z.string()),
  mood: z.array(z.enum(MOODS)).min(1).max(MAX_MOODS),
  layoutDensity: z.enum(LAYOUT_DENSITIES),
  borderRadius: z.enum(BORDER_RADIUS_STYLES),
  shadow: z.enum(SHADOW_STYLES),
  background: z.enum(BACKGROUND_STYLES),
  primaryColor: hexColor,
  secondaryColor: hexColor.optional(),
  paletteMode: z.enum(PALETTE_MODES),
  theme: z.enum(THEME_MODES),
  typography: z.enum(TYPOGRAPHY_STYLES),
  customFont: z.string().optional(),
  typeScale: z.enum(TYPE_SCALES),
  componentStyle: z.enum(COMPONENT_STYLES),
  buttonStyle: z.enum(BUTTON_STYLES),
  iconStyle: z.enum(ICON_STYLES),
  iconLibrary: z.enum(ICON_LIBRARIES),
  imageStyle: z.enum(IMAGE_STYLES),
  animation: z.enum(ANIMATION_LEVELS),
  heroLayout: z.enum(HERO_LAYOUTS),
});

const suggestedDefaultsSchema = z.object({
  region: z.enum(REGIONS).optional(),
  languages: z.array(languageCode).min(1).optional(),
  defaultLanguage: languageCode.optional(),
  currency: z.enum(CURRENCIES).optional(),
  payment: z.enum(PAYMENT_PROVIDERS).optional(),
  paymentModel: z.enum(PAYMENT_MODELS).optional(),
  auth: z.enum(AUTH_PROVIDERS).optional(),
  database: z.enum(DATABASE_PROVIDERS).optional(),
  cms: z.enum(CMS_PROVIDERS).optional(),
  email: z.enum(EMAIL_PROVIDERS).optional(),
  deployment: z.enum(DEPLOYMENT_TARGETS).optional(),
  sections: z.array(z.enum(SECTION_KEYS)).min(1).optional(),
  style: z.enum(DESIGN_STYLES).optional(),
  mood: z.array(z.enum(MOODS)).min(1).max(MAX_MOODS).optional(),
  layoutDensity: z.enum(LAYOUT_DENSITIES).optional(),
  borderRadius: z.enum(BORDER_RADIUS_STYLES).optional(),
  shadowStyle: z.enum(SHADOW_STYLES).optional(),
  background: z.enum(BACKGROUND_STYLES).optional(),
  primaryColor: hexColor.optional(),
  theme: z.enum(THEME_MODES).optional(),
  typography: z.enum(TYPOGRAPHY_STYLES).optional(),
  animation: z.enum(ANIMATION_LEVELS).optional(),
  heroLayout: z.enum(HERO_LAYOUTS).optional(),
});

export const brainstormSchema: z.ZodType<BrainstormContext> = z.object({
  version: z.literal('1.0'),
  createdAt: z.string(),
  productName: z.string().min(1),
  productType: z.enum(PRODUCT_TYPES),
  targetAudience: z.string().min(1),
  valueProposition: z.string().min(1),
  pricingModel: z.enum(PRICING_MODELS),
  competitors: z.array(
    z.object({
      url: z.string(),
      designLanguage: z.string(),
      tone: z.string(),
      strengths: z.array(z.string()),
      weaknesses: z.array(z.string()),
    })
  ),
  differentiators: z.array(z.string()).min(1),
  suggestedDefaults: suggestedDefaultsSchema.optional(),
  contentHints: z.object({
    heroHeadline: z.string().optional(),
    heroSubheadline: z.string().optional(),
    valueProps: z.array(z.string()).optional(),
    ctaPrimary: z.string().optional(),
    ctaSecondary: z.string().optional(),
    sectionNames: z.record(z.string(), z.string()).optional(),
  }),
});

export const siteforgeConfigSchema: z.ZodType<SiteforgeConfig> = z.object({
  version: z.string(),
  createdAt: z.string(),
  projectName: z.string().min(1),
  productType: z.enum(PRODUCT_TYPES),
  regional: regionalSchema,
  payment: z.object({
    enabled: z.boolean(),
    provider: z.enum(PAYMENT_PROVIDERS),
    models: z.array(z.enum(PAYMENT_MODELS)).min(1),
    generateWebhook: z.boolean(),
    generateInvoice: z.boolean(),
  }),
  auth: z.object({
    enabled: z.boolean(),
    provider: z.enum(AUTH_PROVIDERS),
    methods: z.array(z.enum(AUTH_METHODS)),
  }),
  database: z.object({ provider: z.enum(DATABASE_PROVIDERS) }),
  cms: z.object({ provider: z.enum(CMS_PROVIDERS) }),
  email: z.object({
    provider: z.enum(EMAIL_PROVIDERS),
    templateEngine: z.enum(EMAIL_TEMPLATE_ENGINES),
    formSystem: z.enum(FORM_SYSTEMS),
  }),
  seo: z.object({
    package: z.enum(SEO_PACKAGES),
    dynamicOgImage: z.boolean(),
    structuredData: z.boolean(),
    legalPages: z.array(z.enum(LEGAL_PAGES)),
    cookieBanner: z.boolean(),
  }),
  deployment: z.object({
    target: z.enum(DEPLOYMENT_TARGETS),
    generateDockerfile: z.boolean(),
    cicd: z.enum(CICD_OPTIONS),
    generateEnvExample: z.boolean(),
  }),
  design: designSchema,
  sections: z.array(z.enum(SECTION_KEYS)).min(1),
  stack: z.object({
    framework: z.enum(FRAMEWORKS),
    typescript: z.boolean(),
    typescriptStrict: z.boolean(),
    css: z.enum(CSS_SOLUTIONS),
    validation: z.enum(VALIDATION_LIBS),
    analytics: z.enum(ANALYTICS_OPTIONS),
    errorTracking: z.enum(ERROR_TRACKING_OPTIONS),
    testing: z.enum(TESTING_OPTIONS),
  }),
  brainstorm: brainstormSchema.optional(),
});

// ============================================================================
// Parse helpers
// ============================================================================

export type ParseResult<T> = { success: true; data: T } | { success: false; errors: string[] };

function parseWith<T>(schema: z.ZodType<T>, value: unknown): ParseResult<T> {
  const result = schema.safeParse(value);
  if (result.success) {
    return { success: true, data: result.data };
  }
  return {
    success: false,
    errors: result.error.issues.map(
      (issue) => `${issue.path.map(String).join('.') || '(root)'}: ${issue.message}`
    ),
  };
}

export function parseSiteforgeConfig(value: unknown): ParseResult<SiteforgeConfig> {
  return parseWith(siteforgeConfigSchema, value);
}

export function parseBrainstorm(value: unknown): ParseResult<BrainstormContext> {
  return parseWith(brainstormSchema, value);
}
