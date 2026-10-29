/**
 * Phase 2 — Framework
 *
 * The CLAUDE.md brief (critical build rules, font setup, file structure)
 * is written for Next.js; the other frameworks get the same design tokens
 * but generic structure guidance, hence the "experimental" label.
 */

import { select } from '@inquirer/prompts';
import { printPhaseHeader } from './ui.js';
import type { Framework } from '../types/config.js';

export interface FrameworkOptions {
  defaults: Framework;
  skip: boolean;
}

export async function askFramework(options: FrameworkOptions): Promise<Framework> {
  if (options.skip) return options.defaults;

  printPhaseHeader(2, 'Framework');
  return select<Framework>({
    message: 'Framework:',
    default: options.defaults,
    choices: [
      { name: 'Next.js 15 (App Router)', value: 'nextjs' },
      { name: 'Astro 5             (experimental — brief is Next.js-centric)', value: 'astro' },
      { name: 'React + Vite        (experimental — brief is Next.js-centric)', value: 'vite-react' },
      { name: 'Static HTML/CSS/JS  (experimental — brief is Next.js-centric)', value: 'static-html' },
    ],
  });
}
