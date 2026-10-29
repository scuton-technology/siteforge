/**
 * Phase 8 — Content source (CMS)
 */

import { select } from '@inquirer/prompts';
import { printPhaseHeader } from './ui.js';
import type { CmsConfig, CmsProvider } from '../types/config.js';

export interface CmsOptions {
  defaults: CmsConfig;
  skip: boolean;
}

const CMS_CHOICES: Array<{ name: string; value: CmsProvider }> = [
  { name: 'Hardcoded   content lives in components / messages', value: 'hardcoded' },
  { name: 'MDX         .mdx files in content/', value: 'mdx' },
  { name: 'Sanity', value: 'sanity' },
  { name: 'Contentful', value: 'contentful' },
  { name: 'Notion', value: 'notion' },
  { name: 'Strapi', value: 'strapi' },
  { name: 'Directus', value: 'directus' },
];

export async function askCms(options: CmsOptions): Promise<CmsConfig> {
  if (options.skip) return options.defaults;

  printPhaseHeader(8, 'Content');
  const provider = await select<CmsProvider>({
    message: 'Content source (CMS):',
    choices: CMS_CHOICES,
    default: options.defaults.provider,
  });
  return { provider };
}
