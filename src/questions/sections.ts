/**
 * Phase 4 — Sections
 *
 * Which page sections Claude Code should build. The result is kept in
 * canonical order (SECTION_KEYS), which is also the build order in CLAUDE.md.
 */

import { checkbox } from '@inquirer/prompts';
import { sortSections } from './defaults.js';
import { printPhaseHeader } from './ui.js';
import { SECTION_KEYS, type SectionKey } from '../types/config.js';

export interface SectionsOptions {
  defaults: SectionKey[];
  /** Custom section names from brainstorm.contentHints.sectionNames */
  sectionNames?: Record<string, string>;
  skip: boolean;
}

const SECTION_LABELS: Record<SectionKey, string> = {
  navigation: 'Navigation      sticky header + mobile menu',
  hero: 'Hero            above-the-fold headline + CTA',
  features: 'Features        3–6 key benefits',
  'how-it-works': 'How it works    numbered steps',
  pricing: 'Pricing         tier comparison',
  testimonials: 'Testimonials    social proof',
  team: 'Team            people behind the product',
  faq: 'FAQ             accordion of objections',
  'blog-preview': 'Blog preview    latest posts grid',
  newsletter: 'Newsletter      email capture',
  footer: 'Footer          links, legal, socials',
  'cookie-banner': 'Cookie banner   GDPR/KVKK consent',
};

export async function askSections(options: SectionsOptions): Promise<SectionKey[]> {
  if (options.skip) return sortSections(options.defaults);

  printPhaseHeader(4, 'Sections', 'Each section becomes one component in components/sections/.');
  const answer = await checkbox<SectionKey>({
    message: 'Sections to build:',
    choices: SECTION_KEYS.map((key) => {
      const custom = options.sectionNames?.[key];
      return {
        name: custom ? `${SECTION_LABELS[key]}  — "${custom}"` : SECTION_LABELS[key],
        value: key,
        checked: options.defaults.includes(key),
      };
    }),
    required: true,
    validate: (choices) => choices.length > 0 || 'Pick at least one section',
  });

  return sortSections(answer);
}
