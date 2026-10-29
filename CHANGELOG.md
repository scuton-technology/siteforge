# Changelog

All notable changes to siteforge are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- **All question phases are interactive.** Sections, region & languages, payment, auth & database, CMS, email & forms, SEO & legal, deployment and stack details replace the placeholders in `src/questions/_stubs.ts`, with one file per phase.
- **Defaults cascade** (`src/questions/defaults.ts`): regional defaults < preset < brainstorm `suggestedDefaults` < user input. Defaults are recomputed after the product type, region and payment answers, so later phases follow them (blog → MDX, Turkey → Iyzico + KVKK, no payments → no refund policy).
- **`--yes` works for every phase.** Each phase returns its resolved defaults without prompting, and the summary is printed without a confirmation prompt.
- **Design defaults stay coherent.** Once a style is picked, the component, button, background, shadow and radius defaults follow it. Dual-tone palettes ask for a secondary color. Conflicting picks are reported right away.
- **`siteforge upgrade`**: add or remove sections; enable, disable or change a feature (payment, auth & database, CMS, email, SEO & legal, deployment, region, stack); update design tokens; or regenerate CLAUDE.md. It rewrites `.siteforge.json` and keeps a hand-edited `CLAUDE.md` as `CLAUDE.md.bak`.
- **Validation with Zod** (`src/utils/config-schema.ts`) for `.siteforge.json` and `.siteforge/brainstorm.json`, with readable `path: message` errors. The `BrainstormSuggestedDefaults` type now matches `schemas/brainstorm.json`.
- **Test suite** (Vitest): coherence, design tokens, palettes, regional defaults, presets, defaults cascade, brainstorm loader, config schema, the CLAUDE.md generator (including a sweep over every enum value for `undefined` and `[object Object]` leaks), every phase with `skip`, prompt logic through a scriptable `@inquirer/prompts` fake, a check that pressing Enter everywhere gives the same result as `--yes`, and init/upgrade against temp directories.
- **ESLint** flat config with type-aware typescript-eslint rules. CI now runs lint, tests and an `init --yes` smoke test.

### Changed
- `--preset` is applied. Presets were previously loaded but ignored by the question flow. An unknown preset is now an error.
- `--brainstorm` now requires a valid `.siteforge/brainstorm.json`. Without the flag, the file is still auto-detected, and an invalid one is skipped with a warning. Brainstorm files are copied into the new project for the `/siteforge` slash command.
- `init` validates the project name given on the command line and refuses to overwrite an existing siteforge project.
- Prompts only offer values the generator renders: Tailwind-only styling, Zod validation, next-intl for multi-language sites, no `from-brand-image` palette and no custom font. Non-Next.js frameworks are labelled experimental.
- The version has a single source (`src/version.ts`). The CLI reported 0.1.1 while `package.json` was 0.1.2.
- pnpm is the only package manager. `package-lock.json` was removed, and CI and publish use pnpm 10.
- `test` runs `vitest run` (`test:watch` for watch mode); `lint` is `eslint .`.

### Fixed
- CLAUDE.md no longer contradicts its own Tailwind 4 rules. Color tokens are emitted as an `@theme` block for `app/globals.css` instead of `tailwind.config.ts`, the file tree lists `postcss.config.mjs`, and `globals.css` sits at `app/`.
- The Docker deployment instructions tag the image with the project name instead of `docker-app`.
- The EU regional defaults no longer enable next-intl for a single language, and the `other` region keeps its value instead of collapsing to `global`.

### Removed
- The `--no-install` and `--no-git` options, which were parsed but ignored. Siteforge writes no site code, so there is nothing to install or commit.
- The dead "route to framework generators" scaffold path in `init`.

## [0.1.2] — 2026-04-14

### Changed
- Package renamed to `@scuton/siteforge`; README install commands updated accordingly.

## [0.1.1-alpha] — 2026-04-14 (same-day patch)

Real-world test revealed that CLAUDE.md recommendations hit React 19 + R3F v8 incompatibility and cryptic SSR errors when Claude Code actually built the scaffold. These fixes close that gap.

### Added
- **`src/generators/dependency-bundles.ts`** — version-pinned dependency bundles. Every recommended library now has a tested version pin with a reason, so CLAUDE.md can instruct Claude Code to install the exact combination that actually works.
- **Critical Build Rules section** in generated CLAUDE.md — 5 non-negotiable rules learned from real build failures:
  - React 18.3 pin (not React 19)
  - Browser-only components must use `dynamic(..., { ssr: false })`
  - No React Three Fiber in this stack
  - Tailwind 4 CSS-first config (no `tailwind.config.ts`)
  - Lockfile hygiene in monorepos

### Changed
- **Showcase animation level** no longer recommends React Three Fiber. Replaced with animated SVG + Canvas 2D approach that gives 90% of the visual impact with zero compatibility risk.
- **3D hero layout template** rewritten as a full working example using `motion.svg`, parametric torus knot paths, and Canvas 2D particle field via `useAnimationFrame`. Includes the `dynamic(..., { ssr: false })` import pattern inline.
- **Tech Stack animation label** for `showcase` now reads "Framer Motion + GSAP + Lenis + animated SVG/Canvas" instead of mentioning R3F.
- **DO NOT list** expanded with 4 new entries covering React 19, R3F, static browser imports, and `tailwind.config.ts`.

### Lessons learned
This patch exists because we tested siteforge against Claude Code and observed the real failure modes. Every "Critical Build Rule" is a wall we hit. The principle: siteforge should ship fewer options, but the options it ships must be battle-tested.

## [0.1.0-alpha] — 2026-04-14

Initial public release. Pre-release, build from source.

### Added
- CLI entry point (`siteforge init`, `siteforge upgrade`) with Commander.js
- 14-phase interactive question flow orchestrator
- **Phase 3 — Design Language** fully implemented with 17 sub-questions:
  style, reference sites, mood, layout density, border radius, shadow,
  background, primary color, palette mode, theme, typography, type scale,
  component style, button style, icon style, image style, animation, hero layout
- **Design token mapping** (`src/generators/design-tokens.ts`) — converts abstract
  design choices into concrete Tailwind classes and CSS values
- **Coherence resolver** (`src/generators/coherence.ts`) — detects and
  auto-corrects conflicts between high-level design style and sub-choices
  (e.g., overriding `glass` component style when `neo-brutalist` is selected)
- **CLAUDE.md generator** (`src/generators/claude-md.ts`) — produces a 300+ line
  brief with concrete design tokens, build instructions, file structure, and
  anti-patterns
- **Monochromatic palette generator** — produces 11 shades from a single hex
  using HSL brightness adjustment
- **Triadic palette generator** — produces two complementary colors at 120° and
  240° on the color wheel
- **Smart regional defaults** — detects user region from `Intl.DateTimeFormat`
  timezone and pre-fills payment provider, currency, languages, email service,
  and deployment target
- **`/siteforge-brainstorm` Claude Code slash command** — interviews the user
  about their idea, fetches competitor sites with `web_fetch`, analyzes them,
  and produces `.siteforge/brainstorm.json` that pre-fills the CLI
- **Built-in presets:** `saas-az`, `saas-global`, `portfolio-minimal`,
  `blog-mdx`, `landing-basic`
- **JSON Schema** for `brainstorm.json` validation
- **UTF-8 BOM** on generated CLAUDE.md so Windows PowerShell renders
  non-ASCII characters correctly without encoding flags
- Full TypeScript type system for all configuration (`src/types/config.ts`)
- GitHub Actions CI (Node 18, 20, 22 matrix)
- GitHub Actions publish workflow (triggered on version tags)

### Tested
- End-to-end test with neo-brutalist + classic-serif + showcase animation
  config: CLAUDE.md generated, fed to Claude Code, produced 35-file
  TypeScript-clean Next.js 15 project on first try.

### Known limitations
- 11 of 14 question phases are stubs returning defaults; only Phase 3 (Design
  Language), project name, product type, framework, and summary are fully
  interactive.
- No framework scaffold generator yet — siteforge produces CLAUDE.md and
  `.siteforge.json` only; Claude Code builds the actual project files from the
  brief.
- Not yet published to npm.
