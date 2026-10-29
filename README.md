<div align="center">

# 🏗️ siteforge

**Interactive website builder for Claude Code**

Ask questions → generate `CLAUDE.md` → let Claude Code build your site.

[![Status](https://img.shields.io/badge/status-pre--release-orange.svg)](https://github.com/scuton-technology/siteforge)
[![Node](https://img.shields.io/badge/node-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

*Not yet published to npm — build from source (see [Development](#development)).*

</div>

---

## What is siteforge?

Siteforge is an interactive CLI that asks you detailed questions about the website you want to build — framework, design language, payment, auth, deployment — then generates a rich `CLAUDE.md` file that Claude Code reads to build your entire site, section by section.

**Siteforge itself doesn't write your site code.** It writes the *brief* that guides Claude Code.

```bash
npx siteforge init
```

## Why use it?

When you start a project with Claude Code, you spend the first 20 minutes typing out what you want: "Next.js 15 with App Router, Tailwind, shadcn/ui, dark mode, three sections, use this color..." Siteforge turns those 20 minutes into a 2-minute interactive setup and produces a `CLAUDE.md` that is more thorough than what you'd type by hand.

## Does it actually work?

Yes. Here's a real end-to-end test run in April 2026.

### The input: a 2-minute `siteforge init` session

```
Type          : portfolio
Framework     : Next.js 15 (App Router)
Languages     : az, tr, en (Azerbaijani default)
Style         : neo-brutalist
Mood          : professional, technical, energetic
Typography    : classic-serif (Playfair Display + Inter)
Animation     : showcase (Awwwards-level: WebGL + scroll-driven)
Hero          : 3D canvas with React Three Fiber
Sections      : navigation, hero, features, pricing, faq, footer
SEO           : full (meta + sitemap + OG image + JSON-LD)
Legal         : privacy, terms, cookies + cookie banner
Deployment    : Vercel + GitHub Actions
```

Siteforge's coherence resolver auto-corrected two conflicts (the user picked `soft` shadow and `animated` background, which contradict neo-brutalism — overridden to `hard` shadow and `solid` background) and produced a 383-line `CLAUDE.md` with concrete Tailwind tokens for every design decision.

### The output: 35 files, zero manual code

Feeding the generated `CLAUDE.md` to Claude Code with the single prompt *"Read CLAUDE.md and build this site"* produced a complete, TypeScript-clean, production-ready project:

| Layer | Files |
|-------|-------|
| **Config** | `package.json`, `next.config.ts`, `tsconfig.json`, `postcss.config.mjs`, `.env.example` |
| **i18n** | `i18n.ts`, `middleware.ts`, `messages/az.json`, `messages/tr.json`, `messages/en.json` |
| **App** | `app/globals.css` (Tailwind 4 `@theme`), `app/[locale]/layout.tsx`, `app/[locale]/page.tsx` |
| **Providers** | `ThemeProvider` (next-themes), `LenisProvider` (smooth scroll) |
| **Sections** | Navigation (sticky + mobile drawer + language switcher), Hero (R3F torus knot wireframe + floating icosahedra + particles), Features (6-card grid), Pricing (3 tiers + billing toggle), FAQ (accordion), Footer |
| **Legal** | Privacy, Terms, Cookies pages across all 3 locales + shared `LegalPage` component |
| **SEO** | `sitemap.ts`, `robots.ts`, `opengraph-image.tsx` (edge-rendered) |
| **Cookie banner** | GDPR/KVKK-compliant, `localStorage` persistence |
| **CI/CD** | `.github/workflows/deploy.yml` (lint + typecheck + build) |

**Build status:** `✓ Compiled successfully` on the first try. All 5 locale-prefixed pages generated, TypeScript clean, zero hardcoded user-facing strings.

**Key observations from the test:**

- Claude Code respected every design token verbatim. The brutalist button used the exact `shadow-[4px_4px_0_0_rgba(0,0,0,1)]` offset shadow from the brief, not a generic `shadow-md`.
- The hero used React Three Fiber (not a random CSS animation) because the `showcase` animation level explicitly demanded WebGL.
- All three languages got realistic content — not lorem ipsum — because the brief's `DO NOT` list banned it.
- Claude Code chose Tailwind 4's modern `@theme` CSS-first config over the legacy `tailwind.config.ts` approach, because the brief specified "Tailwind CSS 4".

The whole pipeline — from clicking through setup to a running `npm run dev` — took under 15 minutes.

## Quick start

> **Note:** Siteforge is currently pre-release. `npx siteforge init` will be the canonical command once v0.1.0 ships to npm. Until then, clone and build from source:

```bash
git clone https://github.com/scuton-technology/siteforge.git
cd siteforge
pnpm install
pnpm build
node dist/cli.js init my-site
```

Once published to npm:

```bash
# Interactive mode
npx @scuton/siteforge init

# Use a preset
npx @scuton/siteforge init --preset saas-az
npx @scuton/siteforge init --preset portfolio-minimal
npx @scuton/siteforge init --preset blog-mdx

# Start from a brainstorm session
# (First run /siteforge-brainstorm in Claude Code to produce .siteforge/brainstorm.json)
npx @scuton/siteforge init --brainstorm

# Non-interactive: accept every default (regional → preset → brainstorm)
npx @scuton/siteforge init my-site --yes --preset saas-az

# Change an existing project (run inside it)
npx @scuton/siteforge upgrade
```

### `init` options

| Option | Effect |
|--------|--------|
| `[project-name]` | Output directory (lowercase letters, digits, hyphens). Prompted if omitted; `my-site` with `--yes`. |
| `-p, --preset <name>` | Start from a preset: `saas-az`, `saas-global`, `portfolio-minimal`, `blog-mdx`, `landing-basic`. An unknown name is an error. |
| `-b, --brainstorm` | Require `.siteforge/brainstorm.json` and fail if it is missing or invalid. Without the flag the file is still used when present (an invalid file is skipped with a warning). |
| `-y, --yes` | Skip every prompt and use the resolved defaults; the summary is still printed. |

`init` never overwrites an existing siteforge project. Use `siteforge upgrade` inside it instead.

### How defaults are chosen

Every question is pre-filled from four layers. Later layers win:

```
regional defaults (timezone)  <  --preset  <  brainstorm suggestedDefaults  <  your answers
```

Defaults also follow your earlier answers. Picking `blog` as the product type pre-selects MDX and a blog-preview section. Switching the region to Turkey suggests Iyzico and the KVKK page. Declining payments drops the refund policy. In the design phase, the component, button, background, shadow and radius defaults follow the style you pick, so pressing Enter never produces a combination the coherence resolver would have to override.

Prompts only offer values the CLAUDE.md generator can render. Styling is Tailwind-only because every design token is a Tailwind class. Validation is Zod-only, i18n uses next-intl, and frameworks other than Next.js are marked experimental because the brief is Next.js-centric.

## The 14-phase setup

Siteforge walks you through every decision a professional site needs:

| Phase | What it asks |
|-------|--------------|
| **0** | **Brainstorm** — optional Claude Code slash command that talks through your idea and analyzes competitors |
| **1** | Project name & product type (SaaS, portfolio, blog, e-commerce, dashboard) |
| **2** | Framework (Next.js, Astro, Vite+React, static HTML) |
| **3** | **Design Language** — the most critical phase: style, mood, density, radius, shadows, background, typography, components, buttons, icons, hero layout |
| **4** | Sections (Hero, Features, Pricing, FAQ, Footer…) |
| **5** | Region, currency, languages (next-intl is set automatically for more than one language) |
| **6** | Payment provider & model (Paddle, Stripe, Iyzico, Lemon Squeezy, PayTR…) |
| **7** | Auth & database |
| **8** | CMS (MDX, Sanity, Notion, Strapi…) |
| **9** | Email service & templates (Mailcow, Resend, React Email) |
| **10** | SEO package & legal pages (Privacy, Terms, Cookies, KVKK, GDPR) |
| **11** | Deployment target & CI/CD |
| **12** | Stack details (TypeScript, CSS, analytics, error tracking, testing) |
| **13** | Review & confirm |

## Smart regional defaults

Siteforge detects your region from system timezone and pre-fills sensible defaults:

| Region | Payment | Currency | Languages | Email | Deploy |
|--------|---------|----------|-----------|-------|--------|
| 🇦🇿 Azerbaijan | Paddle | AZN | az, tr, en | Mailcow | Self-host VPS |
| 🇹🇷 Turkey | Iyzico | TRY | tr, en | Mailcow | Self-host VPS |
| 🇺🇸 United States | Stripe | USD | en | Resend | Vercel |
| 🇪🇺 European Union | Stripe | EUR | en | Resend | Vercel |
| 🌍 Global | Paddle | USD | en | Resend | Vercel |

Legal-page defaults follow the region: KVKK for Turkey and GDPR for the EU. A refund policy is added when you take payments. You can override any default during setup.

## Brainstorm mode

For fuzzy ideas, use the Claude Code slash command first:

```
/siteforge-brainstorm
```

It interviews you about your idea, fetches competitor sites with `web_fetch`, analyzes their design and tone, suggests differentiation strategies, and writes `.siteforge/brainstorm.json`. When you then run `npx siteforge init` in the same directory, every question comes pre-filled with brainstorm-driven defaults. The file is validated against [`schemas/brainstorm.json`](schemas/brainstorm.json); an invalid file is reported field by field.

## What siteforge generates

Siteforge writes the brief, not the site:

```
my-site/
├── CLAUDE.md                # Rich brief with design tokens + build instructions
├── .siteforge.json          # Your configuration, read by `siteforge upgrade`
└── .siteforge/              # (only if a brainstorm was used, copied for /siteforge)
    ├── brainstorm.json
    └── brainstorm.md
```

After setup, you run `claude` in the project directory and Claude Code reads `CLAUDE.md` to build the project: `package.json`, `app/`, `components/sections/`, `messages/` and so on, section by section.

## Changing a project: `siteforge upgrade`

Run `siteforge upgrade` inside a project. It validates `.siteforge.json` and offers:

- **Add or remove sections**
- **Enable, disable or change a feature**: payment, auth & database, CMS, email & forms, SEO & legal, deployment, region & i18n, stack details
- **Update design tokens**, which re-runs the Design Language phase with your current choices as defaults
- **Regenerate CLAUDE.md only**

Each option reuses the same questions as `init`, pre-filled with the project's current values. Siteforge then rewrites `.siteforge.json` and regenerates `CLAUDE.md`. If `CLAUDE.md` was edited by hand, the old version is saved as `CLAUDE.md.bak` first.

## Development

```bash
git clone git@github.com:scuton-technology/siteforge.git
cd siteforge
pnpm install
pnpm dev           # watch mode
pnpm typecheck     # tsc --noEmit (src + tests)
pnpm lint          # ESLint (typescript-eslint, type-aware)
pnpm test          # Vitest, single run (pnpm test:watch for watch mode)
pnpm build         # production build
node dist/cli.js init   # test locally
```

## Status & Roadmap

**Current:** v0.1.x — pre-release, build from source. The CLAUDE.md generator is production-tested (see [Does it actually work?](#does-it-actually-work)) and produces rich briefs that Claude Code can turn into complete Next.js 15 projects.

### v0.1.0 — MVP (in progress)

- [x] 14-phase interactive setup flow
- [x] Design Language phase with 17 sub-questions (style, mood, density, radius, shadow, background, typography, components, buttons, icons, hero layout, animation)
- [x] Coherence resolver — auto-corrects conflicting design choices
- [x] Smart regional defaults (timezone detection → Azerbaijan/Turkey/US/EU presets)
- [x] CLAUDE.md generator with concrete Tailwind tokens
- [x] JSON Schema for brainstorm.json
- [x] `/siteforge-brainstorm` Claude Code slash command
- [x] End-to-end test: 35-file Next.js project generated from brief
- [x] Every question phase fully interactive, with `--yes`, presets and brainstorm defaults
- [x] Validation of `.siteforge.json` and `brainstorm.json`
- [x] Test suite (Vitest) and lint (ESLint + typescript-eslint)
- [ ] Minimal Next.js scaffold generator (optional — CLAUDE.md already sufficient)
- [ ] npm publish

### v0.2.0 — Framework expansion

- [ ] Astro generator
- [ ] Vite + React generator
- [ ] Static HTML generator
- [x] `siteforge upgrade` command

### v0.3.0 — Ecosystem

- [ ] Theme marketplace
- [ ] Plugin system for custom question packs
- [ ] Community presets

## Contributing

This is early — issues, PRs, and discussion very welcome. Good first contributions:

- Teach the CLAUDE.md generator a new option (for example a payment provider's integration notes), then offer it in its phase in `src/questions/`
- Add a new preset in `src/utils/presets.ts`
- Improve a design style's coherence rules in `src/generators/coherence.ts`

## License

MIT © [Scuton Technology](https://scuton.com)

---

<div align="center">
<strong>Build smarter, ship faster.</strong>
</div>
