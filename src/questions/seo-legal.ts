/**
 * Phase 10 — SEO & legal
 *
 * Legal pages default from the region and payment answers (KVKK for
 * Turkey, GDPR for the EU, refund policy when taking payments) — see
 * legalPagesFor() in defaults.ts.
 */

import { checkbox, confirm, select } from '@inquirer/prompts';
import { printPhaseHeader } from './ui.js';
import type { LegalPage, SeoConfig, SeoPackage } from '../types/config.js';

export interface SeoLegalOptions {
  defaults: SeoConfig;
  skip: boolean;
}

const PACKAGE_CHOICES: Array<{ name: string; value: SeoPackage }> = [
  { name: 'Full      metadata + sitemap + robots', value: 'full' },
  { name: 'Minimal   metadata only', value: 'minimal' },
  { name: 'None', value: 'none' },
];

const LEGAL_CHOICES: Array<{ name: string; value: LegalPage }> = [
  { name: 'Privacy Policy', value: 'privacy' },
  { name: 'Terms of Service', value: 'terms' },
  { name: 'Cookie Policy', value: 'cookies' },
  { name: 'KVKK Aydınlatma Metni (Turkey)', value: 'kvkk' },
  { name: 'GDPR Notice (EU)', value: 'gdpr' },
  { name: 'Refund Policy', value: 'refund' },
];

export async function askSeoLegal(options: SeoLegalOptions): Promise<SeoConfig> {
  if (options.skip) return options.defaults;

  printPhaseHeader(10, 'SEO & legal');
  const { defaults } = options;
  const pkg = await select<SeoPackage>({
    message: 'SEO package:',
    choices: PACKAGE_CHOICES,
    default: defaults.package,
  });

  const hasSeo = pkg !== 'none';
  const dynamicOgImage = hasSeo
    ? await confirm({ message: 'Generate a dynamic OG image?', default: defaults.dynamicOgImage })
    : false;
  const structuredData = hasSeo
    ? await confirm({ message: 'Add JSON-LD structured data?', default: defaults.structuredData })
    : false;

  const legalPages = await checkbox<LegalPage>({
    message: 'Legal pages:',
    choices: LEGAL_CHOICES.map((c) => ({ ...c, checked: defaults.legalPages.includes(c.value) })),
  });

  const cookieBanner = await confirm({
    message: 'Cookie consent banner?',
    default: defaults.cookieBanner,
  });

  return { package: pkg, dynamicOgImage, structuredData, legalPages, cookieBanner };
}
