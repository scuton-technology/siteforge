/**
 * Siteforge Configuration Types
 *
 * These types define the shape of every choice the user can make
 * during `siteforge init`. They match the schema in brainstorm.json
 * so the brainstorm slash command output can directly pre-fill defaults.
 *
 * Every union is derived from a `const` array so the same list drives
 * the TypeScript type, runtime validation (config-schema.ts) and tests.
 */

// ============================================================================
// Top-level config
// ============================================================================

export interface SiteforgeConfig {
  version: string;
  createdAt: string;
  projectName: string;
  productType: ProductType;

  regional: RegionalConfig;
  payment: PaymentConfig;
  auth: AuthConfig;
  database: DatabaseConfig;
  cms: CmsConfig;
  email: EmailConfig;
  seo: SeoConfig;
  deployment: DeploymentConfig;
  design: DesignConfig;
  sections: SectionKey[];
  stack: StackConfig;

  /** Optional product context from /siteforge-brainstorm */
  brainstorm?: BrainstormContext;
}

// ============================================================================
// Product type
// ============================================================================

export const PRODUCT_TYPES = [
  'saas',
  'portfolio',
  'blog',
  'ecommerce',
  'landing',
  'dashboard',
  'custom',
] as const;
export type ProductType = (typeof PRODUCT_TYPES)[number];

// ============================================================================
// Regional & i18n
// ============================================================================

export const REGIONS = ['AZ', 'TR', 'US', 'EU', 'global', 'other'] as const;
export type Region = (typeof REGIONS)[number];

export const CURRENCIES = ['AZN', 'TRY', 'USD', 'EUR', 'GBP'] as const;
export type Currency = (typeof CURRENCIES)[number];

export const I18N_LIBRARIES = ['next-intl', 'next-i18next', 'paraglide', 'custom', 'none'] as const;
export type I18nLibrary = (typeof I18N_LIBRARIES)[number];

export interface RegionalConfig {
  region: Region;
  currency: Currency;
  languages: string[];
  defaultLanguage: string;
  i18nLibrary: I18nLibrary;
}

// ============================================================================
// Payment
// ============================================================================

export const PAYMENT_PROVIDERS = [
  'paddle',
  'stripe',
  'iyzico',
  'lemonsqueezy',
  'localcard-az',
  'paytr',
  'none',
] as const;
export type PaymentProvider = (typeof PAYMENT_PROVIDERS)[number];

export const PAYMENT_MODELS = [
  'subscription',
  'one-time',
  'credit-pack',
  'usage-based',
  'none',
] as const;
export type PaymentModel = (typeof PAYMENT_MODELS)[number];

export interface PaymentConfig {
  enabled: boolean;
  provider: PaymentProvider;
  models: PaymentModel[];
  generateWebhook: boolean;
  generateInvoice: boolean;
}

// ============================================================================
// Auth & Database
// ============================================================================

export const AUTH_PROVIDERS = [
  'nextauth',
  'clerk',
  'supabase',
  'better-auth',
  'custom-jwt',
  'none',
] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export const AUTH_METHODS = [
  'email-password',
  'magic-link',
  'google',
  'github',
  'phone-otp',
] as const;
export type AuthMethod = (typeof AUTH_METHODS)[number];

export interface AuthConfig {
  enabled: boolean;
  provider: AuthProvider;
  methods: AuthMethod[];
}

export const DATABASE_PROVIDERS = [
  'postgres-prisma',
  'postgres-drizzle',
  'supabase',
  'sqlite-prisma',
  'mongodb',
  'none',
] as const;
export type DatabaseProvider = (typeof DATABASE_PROVIDERS)[number];

export interface DatabaseConfig {
  provider: DatabaseProvider;
}

// ============================================================================
// CMS
// ============================================================================

export const CMS_PROVIDERS = [
  'hardcoded',
  'mdx',
  'sanity',
  'contentful',
  'notion',
  'strapi',
  'directus',
] as const;
export type CmsProvider = (typeof CMS_PROVIDERS)[number];

export interface CmsConfig {
  provider: CmsProvider;
}

// ============================================================================
// Email
// ============================================================================

export const EMAIL_PROVIDERS = [
  'mailcow',
  'resend',
  'sendgrid',
  'postmark',
  'aws-ses',
  'none',
] as const;
export type EmailProvider = (typeof EMAIL_PROVIDERS)[number];

export const EMAIL_TEMPLATE_ENGINES = ['react-email', 'mjml', 'plain-html', 'none'] as const;
export type EmailTemplateEngine = (typeof EMAIL_TEMPLATE_ENGINES)[number];

export const FORM_SYSTEMS = [
  'none',
  'react-hook-form-zod',
  'formspree',
  'backend-endpoint',
] as const;
export type FormSystem = (typeof FORM_SYSTEMS)[number];

export interface EmailConfig {
  provider: EmailProvider;
  templateEngine: EmailTemplateEngine;
  formSystem: FormSystem;
}

// ============================================================================
// SEO & Legal
// ============================================================================

export const SEO_PACKAGES = ['full', 'minimal', 'none'] as const;
export type SeoPackage = (typeof SEO_PACKAGES)[number];

export const LEGAL_PAGES = ['privacy', 'terms', 'cookies', 'kvkk', 'gdpr', 'refund'] as const;
export type LegalPage = (typeof LEGAL_PAGES)[number];

export interface SeoConfig {
  package: SeoPackage;
  dynamicOgImage: boolean;
  structuredData: boolean;
  legalPages: LegalPage[];
  cookieBanner: boolean;
}

// ============================================================================
// Deployment
// ============================================================================

export const DEPLOYMENT_TARGETS = [
  'self-host-vps',
  'vercel',
  'cloudflare-pages',
  'netlify',
  'docker',
  'railway',
] as const;
export type DeploymentTarget = (typeof DEPLOYMENT_TARGETS)[number];

export const CICD_OPTIONS = ['github-actions', 'gitlab-ci', 'none'] as const;
export type CiCd = (typeof CICD_OPTIONS)[number];

export interface DeploymentConfig {
  target: DeploymentTarget;
  generateDockerfile: boolean;
  cicd: CiCd;
  generateEnvExample: boolean;
}

// ============================================================================
// Design Language (Phase 3)
// ============================================================================

export const DESIGN_STYLES = [
  'minimalist-modern',
  'bold-editorial',
  'glassmorphism',
  'neo-brutalist',
  'bento-grid',
  'retro',
  'cyberpunk',
  'organic',
  'corporate',
  'playful',
  'luxury',
  'custom',
] as const;
export type DesignStyle = (typeof DESIGN_STYLES)[number];

export const MOODS = [
  'professional',
  'playful',
  'luxurious',
  'technical',
  'trustworthy',
  'energetic',
  'warm',
  'modern',
  'nostalgic',
  'bold',
  'calm',
  'mysterious',
] as const;
export type Mood = (typeof MOODS)[number];

export const LAYOUT_DENSITIES = ['spacious', 'balanced', 'dense'] as const;
export type LayoutDensity = (typeof LAYOUT_DENSITIES)[number];

export const BORDER_RADIUS_STYLES = ['sharp', 'subtle', 'rounded', 'pill'] as const;
export type BorderRadiusStyle = (typeof BORDER_RADIUS_STYLES)[number];

export const SHADOW_STYLES = ['none', 'soft', 'hard', 'neon', 'layered'] as const;
export type ShadowStyle = (typeof SHADOW_STYLES)[number];

export const BACKGROUND_STYLES = [
  'solid',
  'subtle-gradient',
  'mesh-gradient',
  'animated',
  'grid',
  'noise',
] as const;
export type BackgroundStyle = (typeof BACKGROUND_STYLES)[number];

export const PALETTE_MODES = [
  'single-accent',
  'dual-tone',
  'triadic',
  'monochromatic',
  'from-brand-image',
] as const;
export type PaletteMode = (typeof PALETTE_MODES)[number];

export const THEME_MODES = ['light', 'dark', 'both', 'system'] as const;
export type ThemeMode = (typeof THEME_MODES)[number];

export const TYPOGRAPHY_STYLES = [
  'modern-sans',
  'geometric-sans',
  'humanist-sans',
  'classic-serif',
  'modern-serif',
  'mono',
  'mixed',
  'custom',
] as const;
export type TypographyStyle = (typeof TYPOGRAPHY_STYLES)[number];

export const TYPE_SCALES = ['compact', 'balanced', 'dramatic'] as const;
export type TypeScale = (typeof TYPE_SCALES)[number];

export const COMPONENT_STYLES = [
  'flat',
  'outlined',
  'soft-filled',
  'glass',
  'gradient',
  'raised',
] as const;
export type ComponentStyle = (typeof COMPONENT_STYLES)[number];

export const BUTTON_STYLES = [
  'solid-pill',
  'solid-rounded',
  'outlined',
  'gradient-fill',
  'glass',
  'neo-brutalist',
] as const;
export type ButtonStyle = (typeof BUTTON_STYLES)[number];

export const ICON_STYLES = ['outline', 'solid', 'duotone', 'hand-drawn', '3d'] as const;
export type IconStyle = (typeof ICON_STYLES)[number];

export const ICON_LIBRARIES = ['lucide', 'heroicons', 'react-icons', 'phosphor', 'none'] as const;
export type IconLibrary = (typeof ICON_LIBRARIES)[number];

export const IMAGE_STYLES = [
  'photography',
  '3d-renders',
  '2d-illustrations',
  'abstract-shapes',
  'screenshots',
  'none',
] as const;
export type ImageStyle = (typeof IMAGE_STYLES)[number];

export const ANIMATION_LEVELS = ['none', 'subtle', 'medium', 'heavy', 'showcase'] as const;
export type AnimationLevel = (typeof ANIMATION_LEVELS)[number];

export const HERO_LAYOUTS = [
  'centered',
  'split',
  'fullscreen-video',
  'animated-gradient',
  '3d',
  'asymmetric',
  'terminal',
] as const;
export type HeroLayout = (typeof HERO_LAYOUTS)[number];

export interface DesignConfig {
  style: DesignStyle;
  referenceSites: string[];
  mood: Mood[];
  layoutDensity: LayoutDensity;
  borderRadius: BorderRadiusStyle;
  shadow: ShadowStyle;
  background: BackgroundStyle;
  primaryColor: string;
  secondaryColor?: string;
  paletteMode: PaletteMode;
  theme: ThemeMode;
  typography: TypographyStyle;
  customFont?: string;
  typeScale: TypeScale;
  componentStyle: ComponentStyle;
  buttonStyle: ButtonStyle;
  iconStyle: IconStyle;
  iconLibrary: IconLibrary;
  imageStyle: ImageStyle;
  animation: AnimationLevel;
  heroLayout: HeroLayout;
}

// ============================================================================
// Sections
// ============================================================================

/** Canonical section order — also the order sections are built in */
export const SECTION_KEYS = [
  'navigation',
  'hero',
  'features',
  'how-it-works',
  'pricing',
  'testimonials',
  'team',
  'faq',
  'blog-preview',
  'newsletter',
  'footer',
  'cookie-banner',
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

// ============================================================================
// Stack (framework, TS, CSS, analytics, etc.)
// ============================================================================

export const FRAMEWORKS = ['nextjs', 'astro', 'vite-react', 'static-html'] as const;
export type Framework = (typeof FRAMEWORKS)[number];

export const CSS_SOLUTIONS = [
  'tailwind-shadcn',
  'tailwind',
  'css-modules',
  'styled-components',
  'plain-css',
] as const;
export type CssSolution = (typeof CSS_SOLUTIONS)[number];

export const VALIDATION_LIBS = ['zod', 'yup', 'valibot', 'none'] as const;
export type ValidationLib = (typeof VALIDATION_LIBS)[number];

export const ANALYTICS_OPTIONS = ['none', 'plausible', 'ga4', 'vercel-analytics', 'umami'] as const;
export type Analytics = (typeof ANALYTICS_OPTIONS)[number];

export const ERROR_TRACKING_OPTIONS = ['none', 'sentry', 'logrocket', 'glitchtip'] as const;
export type ErrorTracking = (typeof ERROR_TRACKING_OPTIONS)[number];

export const TESTING_OPTIONS = ['none', 'vitest', 'vitest-playwright', 'jest-cypress'] as const;
export type Testing = (typeof TESTING_OPTIONS)[number];

export interface StackConfig {
  framework: Framework;
  typescript: boolean;
  typescriptStrict: boolean;
  css: CssSolution;
  validation: ValidationLib;
  analytics: Analytics;
  errorTracking: ErrorTracking;
  testing: Testing;
}

// ============================================================================
// Brainstorm context (from /siteforge-brainstorm)
// ============================================================================

export interface CompetitorAnalysis {
  url: string;
  designLanguage: string;
  tone: string;
  strengths: string[];
  weaknesses: string[];
}

export interface ContentHints {
  heroHeadline?: string;
  heroSubheadline?: string;
  valueProps?: string[];
  ctaPrimary?: string;
  ctaSecondary?: string;
  sectionNames?: Record<string, string>;
}

export const PRICING_MODELS = [
  'free',
  'freemium',
  'subscription',
  'one-time',
  'usage-based',
] as const;
export type PricingModel = (typeof PRICING_MODELS)[number];

/**
 * Per-question defaults suggested by the brainstorm session.
 * Field names follow schemas/brainstorm.json (e.g. `shadowStyle`, `payment`),
 * not the SiteforgeConfig shape — questions/defaults.ts maps between them.
 */
export interface BrainstormSuggestedDefaults {
  region?: Region;
  languages?: string[];
  defaultLanguage?: string;
  currency?: Currency;
  payment?: PaymentProvider;
  paymentModel?: PaymentModel;
  auth?: AuthProvider;
  database?: DatabaseProvider;
  cms?: CmsProvider;
  email?: EmailProvider;
  deployment?: DeploymentTarget;
  sections?: SectionKey[];
  style?: DesignStyle;
  mood?: Mood[];
  layoutDensity?: LayoutDensity;
  borderRadius?: BorderRadiusStyle;
  shadowStyle?: ShadowStyle;
  background?: BackgroundStyle;
  primaryColor?: string;
  theme?: ThemeMode;
  typography?: TypographyStyle;
  animation?: AnimationLevel;
  heroLayout?: HeroLayout;
}

export interface BrainstormContext {
  version: '1.0';
  createdAt: string;
  productName: string;
  productType: ProductType;
  targetAudience: string;
  valueProposition: string;
  pricingModel: PricingModel;
  competitors: CompetitorAnalysis[];
  differentiators: string[];
  /** Required by schemas/brainstorm.json; optional here so older files still load */
  suggestedDefaults?: BrainstormSuggestedDefaults;
  contentHints: ContentHints;
}

// ============================================================================
// Defaults layers (presets, brainstorm suggestions)
// ============================================================================

/**
 * A partial config used as one layer of the defaults cascade
 * (regional defaults < preset < brainstorm < user input).
 * Every slice is optional and partial; layers must not contain
 * `undefined` values so they can be spread over each other.
 */
export interface DefaultsLayer {
  productType?: ProductType;
  regional?: Partial<RegionalConfig>;
  payment?: Partial<PaymentConfig>;
  auth?: Partial<AuthConfig>;
  database?: Partial<DatabaseConfig>;
  cms?: Partial<CmsConfig>;
  email?: Partial<EmailConfig>;
  seo?: Partial<SeoConfig>;
  deployment?: Partial<DeploymentConfig>;
  design?: Partial<DesignConfig>;
  sections?: SectionKey[];
  stack?: Partial<StackConfig>;
}
