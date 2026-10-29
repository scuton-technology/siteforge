# Contributing to siteforge

Thanks for considering a contribution! Siteforge is early and there's plenty of low-hanging fruit.

## Development setup

```bash
git clone https://github.com/scuton-technology/siteforge.git
cd siteforge
pnpm install
pnpm dev           # watch mode
pnpm typecheck     # tsc --noEmit (src + tests)
pnpm lint          # ESLint with type-aware typescript-eslint rules
pnpm test          # Vitest, single run (pnpm test:watch for watch mode)
pnpm build         # production bundle
node dist/cli.js init test-project   # manual smoke test
```

## Project structure

```
src/
├── cli.ts                    # Entry point (Commander.js)
├── version.ts                # Single version source (tested against package.json)
├── commands/
│   ├── init.ts               # Main setup orchestrator
│   └── upgrade.ts            # Change an existing project, regenerate CLAUDE.md
├── questions/                # One file per phase
│   ├── index.ts              # Orchestrator calling each phase in order
│   ├── defaults.ts           # Defaults cascade (regional < preset < brainstorm < answers)
│   ├── design.ts             # Phase 3 — Design Language
│   ├── summary.ts            # Phase 13 — summary & confirmation
│   └── ...                   # sections, regional, payment, auth-database, cms, ...
├── generators/
│   ├── design-tokens.ts      # Abstract choice → concrete Tailwind class
│   ├── coherence.ts          # Conflict detection & auto-correction
│   ├── palette.ts            # Monochromatic / triadic color math
│   ├── claude-md.ts          # Main CLAUDE.md composer
│   └── claude-md-sections.ts # Helper section generators
├── types/config.ts           # Const enum arrays + derived types
└── utils/
    ├── config-schema.ts      # Zod schemas for .siteforge.json and brainstorm.json
    ├── regional-defaults.ts  # Timezone → region detection
    ├── brainstorm-loader.ts  # Load + validate .siteforge/brainstorm.json
    ├── project-files.ts      # Read/write .siteforge.json and CLAUDE.md
    └── presets.ts            # Built-in quickstart configs
test/                         # Vitest suites mirroring src/, plus helpers/
```

Every phase takes `{ defaults, skip }`. With `skip: true` (`--yes`) it returns `defaults` without prompting. Only offer choices the CLAUDE.md generator can render.

## Good first contributions

### 1. Teach the generator a new option

Many enum values are accepted by the types but not offered in prompts, because the CLAUDE.md generator has nothing specific to say about them (e.g. the `from-brand-image` palette mode, the `custom` typography, CSS Modules, Yup/Valibot, i18n libraries other than next-intl). Add rendering in `src/generators/`, a test in `test/generators/claude-md.test.ts`, then offer the value in its phase.

### 2. Add a new preset

Open `src/utils/presets.ts`. Add a new preset by following the existing pattern. Ideas:
- `ecommerce-shopify` — Shopify Hydrogen-based
- `docs-fumadocs` — documentation site preset
- `dashboard-admin` — admin dashboard preset

### 3. Improve design style coherence rules

Open `src/generators/coherence.ts`. Each design style (minimalist-modern, neo-brutalist, glassmorphism, etc.) declares which component styles, button styles, backgrounds, shadows, and border radii are compatible. If you find a combination that should or shouldn't work, update the `STYLE_RULES` map.

### 4. Write a new framework generator

The `src/generators/` directory currently only has the CLAUDE.md generator. Framework scaffold generators (Astro, Vite+React, static HTML) are on the v0.2 roadmap but could be started now.

### 5. Add tests

Tests live in `test/`. Prompt logic is tested without a TTY through the scriptable fake in `test/helpers/prompts.ts` (`vi.mock('@inquirer/prompts', ...)`, `answer([/message/, value])`, `callFor(/message/)`).

## Pull request guidelines

- One logical change per PR
- `pnpm typecheck`, `pnpm lint` and `pnpm test` must pass
- `pnpm build` must succeed
- For user-facing changes, update README and CHANGELOG
- For new question modules, test the full flow with `node dist/cli.js init test-project`

## Code style

- TypeScript strict mode, no `any`
- ESM imports with `.js` extension (even for `.ts` files — TypeScript quirk)
- Prefer `const` + function expressions over `function` declarations for exports
- Keep functions small and single-purpose
- Comment the *why*, not the *what*

## Questions?

Open a GitHub issue or discussion. Siteforge is built by [Scuton Technology](https://scuton.com) and we're happy to chat.
