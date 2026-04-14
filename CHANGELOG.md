# Changelog

All notable changes to siteforge are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
