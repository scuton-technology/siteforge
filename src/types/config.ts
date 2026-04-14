/**
 * Siteforge Configuration Types
 *
 * These types define the shape of every choice the user can make
 * during `siteforge init`. They match the schema in brainstorm.json
 * so the brainstorm slash command output can directly pre-fill defaults.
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

export type ProductType =
  | 'saas'
  | 'portfolio'
  | 'blog'
  | 'ecommerce'
  | 'landing'
  | 'dashboard'
  | 'custom';

// ============================================================================
// Regional & i18n
// ============================================================================

export type Region = 'AZ' | 'TR' | 'US' | 'EU' | 'global' | 'other';
export type Currency = 'AZN' | 'TRY' | 'USD' | 'EUR' | 'GBP';
export type I18nLibrary = 'next-intl' | 'next-i18next' | 'paraglide' | 'custom' | 'none';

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

export type PaymentProvider =
  | 'paddle'
  | 'stripe'
  | 'iyzico'
  | 'lemonsqueezy'
  | 'localcard-az'
  | 'paytr'
  | 'none';

export type PaymentModel =
  | 'subscription'
  | 'one-time'
  | 'credit-pack'
  | 'usage-based'
  | 'none';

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

export type AuthProvider =
  | 'nextauth'
  | 'clerk'
  | 'supabase'
  | 'better-auth'
  | 'custom-jwt'
  | 'none';

export type AuthMethod = 'email-password' | 'magic-link' | 'google' | 'github' | 'phone-otp';

export interface AuthConfig {
  enabled: boolean;
  provider: AuthProvider;
  methods: AuthMethod[];
}

export type DatabaseProvider =
  | 'postgres-prisma'
  | 'postgres-drizzle'
  | 'supabase'
  | 'sqlite-prisma'
  | 'mongodb'
  | 'none';

export interface DatabaseConfig {
  provider: DatabaseProvider;
}

// ============================================================================
// CMS
// ============================================================================

export type CmsProvider =
  | 'hardcoded'
  | 'mdx'
  | 'sanity'
  | 'contentful'
  | 'notion'
  | 'strapi'
  | 'directus';

export interface CmsConfig {
  provider: CmsProvider;
}

// ============================================================================
// Email
// ============================================================================

export type EmailProvider =
  | 'mailcow'
  | 'resend'
  | 'sendgrid'
  | 'postmark'
  | 'aws-ses'
  | 'none';

export type EmailTemplateEngine = 'react-email' | 'mjml' | 'plain-html' | 'none';

export interface EmailConfig {
  provider: EmailProvider;
  templateEngine: EmailTemplateEngine;
  formSystem: 'none' | 'react-hook-form-zod' | 'formspree' | 'backend-endpoint';
}

// ============================================================================
// SEO & Legal
// ============================================================================

export type SeoPackage = 'full' | 'minimal' | 'none';

export type LegalPage =
  | 'privacy'
  | 'terms'
  | 'cookies'
  | 'kvkk'
  | 'gdpr'
  | 'refund';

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

export type DeploymentTarget =
  | 'self-host-vps'
  | 'vercel'
  | 'cloudflare-pages'
  | 'netlify'
  | 'docker'
  | 'railway';

export type CiCd = 'github-actions' | 'gitlab-ci' | 'none';

export interface DeploymentConfig {
  target: DeploymentTarget;
  generateDockerfile: boolean;
  cicd: CiCd;
  generateEnvExample: boolean;
}

// ============================================================================
// Design Language (Phase 3)
// ============================================================================

export type DesignStyle =
  | 'minimalist-modern'
  | 'bold-editorial'
  | 'glassmorphism'
  | 'neo-brutalist'
  | 'bento-grid'
  | 'retro'
  | 'cyberpunk'
  | 'organic'
  | 'corporate'
  | 'playful'
  | 'luxury'
  | 'custom';

export type Mood =
  | 'professional'
  | 'playful'
  | 'luxurious'
  | 'technical'
  | 'trustworthy'
  | 'energetic'
  | 'warm'
  | 'modern'
  | 'nostalgic'
  | 'bold'
  | 'calm'
  | 'mysterious';

export type LayoutDensity = 'spacious' | 'balanced' | 'dense';
export type BorderRadiusStyle = 'sharp' | 'subtle' | 'rounded' | 'pill';
export type ShadowStyle = 'none' | 'soft' | 'hard' | 'neon' | 'layered';
export type BackgroundStyle =
  | 'solid'
  | 'subtle-gradient'
  | 'mesh-gradient'
  | 'animated'
  | 'grid'
  | 'noise';

export type PaletteMode =
  | 'single-accent'
  | 'dual-tone'
  | 'triadic'
  | 'monochromatic'
  | 'from-brand-image';

export type ThemeMode = 'light' | 'dark' | 'both' | 'system';

export type TypographyStyle =
  | 'modern-sans'
  | 'geometric-sans'
  | 'humanist-sans'
  | 'classic-serif'
  | 'modern-serif'
  | 'mono'
  | 'mixed'
  | 'custom';

export type TypeScale = 'compact' | 'balanced' | 'dramatic';

export type ComponentStyle =
  | 'flat'
  | 'outlined'
  | 'soft-filled'
  | 'glass'
  | 'gradient'
  | 'raised';

export type ButtonStyle =
  | 'solid-pill'
  | 'solid-rounded'
  | 'outlined'
  | 'gradient-fill'
  | 'glass'
  | 'neo-brutalist';

export type IconStyle = 'outline' | 'solid' | 'duotone' | 'hand-drawn' | '3d';

export type ImageStyle =
  | 'photography'
  | '3d-renders'
  | '2d-illustrations'
  | 'abstract-shapes'
  | 'screenshots'
  | 'none';

export type AnimationLevel = 'none' | 'subtle' | 'medium' | 'heavy' | 'showcase';

export type HeroLayout =
  | 'centered'
  | 'split'
  | 'fullscreen-video'
  | 'animated-gradient'
  | '3d'
  | 'asymmetric'
  | 'terminal';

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
  iconLibrary: 'lucide' | 'heroicons' | 'react-icons' | 'phosphor' | 'none';
  imageStyle: ImageStyle;
  animation: AnimationLevel;
  heroLayout: HeroLayout;
}

// ============================================================================
// Sections
// ============================================================================

export type SectionKey =
  | 'navigation'
  | 'hero'
  | 'features'
  | 'how-it-works'
  | 'pricing'
  | 'testimonials'
  | 'team'
  | 'faq'
  | 'blog-preview'
  | 'newsletter'
  | 'footer'
  | 'cookie-banner';

// ============================================================================
// Stack (framework, TS, CSS, analytics, etc.)
// ============================================================================

export type Framework = 'nextjs' | 'astro' | 'vite-react' | 'static-html';

export type CssSolution =
  | 'tailwind-shadcn'
  | 'tailwind'
  | 'css-modules'
  | 'styled-components'
  | 'plain-css';

export type ValidationLib = 'zod' | 'yup' | 'valibot' | 'none';

export type Analytics = 'none' | 'plausible' | 'ga4' | 'vercel-analytics' | 'umami';

export type ErrorTracking = 'none' | 'sentry' | 'logrocket' | 'glitchtip';

export type Testing = 'none' | 'vitest' | 'vitest-playwright' | 'jest-cypress';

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

export interface BrainstormContext {
  version: '1.0';
  createdAt: string;
  productName: string;
  productType: ProductType;
  targetAudience: string;
  valueProposition: string;
  pricingModel: 'free' | 'freemium' | 'subscription' | 'one-time' | 'usage-based';
  competitors: CompetitorAnalysis[];
  differentiators: string[];
  contentHints: ContentHints;
}
