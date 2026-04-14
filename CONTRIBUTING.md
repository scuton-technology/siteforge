# Contributing to siteforge

Thanks for considering a contribution! Siteforge is early and there's plenty of low-hanging fruit.

## Development setup

```bash
git clone https://github.com/scuton-technology/siteforge.git
cd siteforge
pnpm install
pnpm dev           # watch mode
pnpm typecheck     # tsc --noEmit
pnpm build         # production bundle
node dist/cli.js init test-project   # manual smoke test
```

## Project structure

```
src/
├── cli.ts                    # Entry point (Commander.js)
├── commands/
│   ├── init.ts               # Main setup orchestrator
│   └── upgrade.ts            # Stub — add sections to existing projects
├── questions/                # One file per phase
│   ├── index.ts              # Orchestrator calling each phase in order
│   ├── design.ts             # Phase 3 — fully implemented (reference)
│   ├── summary.ts            # Phase 14 — fully implemented
│   ├── _stubs.ts             # 11 stub phases (good contribution target)
│   └── ...
├── generators/
│   ├── design-tokens.ts      # Abstract choice → concrete Tailwind class
│   ├── coherence.ts          # Conflict detection & auto-correction
│   ├── claude-md.ts          # Main CLAUDE.md composer
│   └── claude-md-sections.ts # Helper section generators
├── types/config.ts           # Full TypeScript type system
└── utils/
    ├── regional-defaults.ts  # Timezone → region detection
    ├── brainstorm-loader.ts  # Load .siteforge/brainstorm.json
    └── presets.ts            # Built-in quickstart configs
```

## Good first contributions

### 1. Expand a stub question module

Open `src/questions/_stubs.ts`. It contains 11 phase stubs that currently return default values. Pick one (e.g., `askPayment`, `askRegional`, `askSections`) and turn it into a full interactive flow using `@inquirer/prompts`.

Use `src/questions/design.ts` as the reference — it's the most complete phase and shows the patterns for `select`, `checkbox`, `input` with validation.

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

No test suite yet. Vitest is installed and ready. Good first tests:
- `regional-defaults.ts` — verify timezone → region mapping
- `design-tokens.ts` — verify token maps have entries for every enum value
- `coherence.ts` — verify every style has rules defined
- Color math helpers (`adjustBrightness`, `triadicColors`)

## Pull request guidelines

- One logical change per PR
- `pnpm typecheck` must pass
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
