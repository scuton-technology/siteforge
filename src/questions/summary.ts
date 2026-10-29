/**
 * Phase 13 — Summary & Confirmation
 *
 * Shows the full config to the user in a readable format and asks for
 * final confirmation before writing files. With `skip` (--yes) the
 * summary is still printed but confirmation is implied.
 */

import { confirm } from '@inquirer/prompts';
import chalk from 'chalk';
import type { SiteforgeConfig } from '../types/config.js';

export interface SummaryOptions {
  skip: boolean;
}

export async function confirmSummary(
  config: SiteforgeConfig,
  options: SummaryOptions
): Promise<boolean> {
  console.log('\n' + chalk.bold.cyan('━'.repeat(50)));
  console.log(chalk.bold.cyan('  SITEFORGE — PROJECT SUMMARY'));
  console.log(chalk.bold.cyan('━'.repeat(50)));

  const rows: Array<{ key: string; value: string } | { divider: true }> = [
    { key: 'Name', value: config.projectName },
    { key: 'Type', value: config.productType },
    { key: 'Framework', value: config.stack.framework },
    {
      key: 'TypeScript',
      value: config.stack.typescript
        ? `Yes${config.stack.typescriptStrict ? ' (strict)' : ''}`
        : 'No',
    },
    { divider: true },
    { key: 'Region', value: config.regional.region },
    { key: 'Currency', value: config.regional.currency },
    { key: 'Languages', value: config.regional.languages.join(', ') },
    { key: 'i18n', value: config.regional.i18nLibrary },
    { divider: true },
    {
      key: 'Payment',
      value: config.payment.enabled
        ? `${config.payment.provider} (${config.payment.models.join(', ')})`
        : 'None',
    },
    { key: 'Auth', value: config.auth.enabled ? config.auth.provider : 'None' },
    { key: 'Database', value: config.database.provider },
    { key: 'CMS', value: config.cms.provider },
    { key: 'Email', value: config.email.provider },
    { divider: true },
    { key: 'Style', value: config.design.style },
    { key: 'Mood', value: config.design.mood.join(', ') },
    { key: 'Primary color', value: config.design.primaryColor },
    { key: 'Theme', value: config.design.theme },
    { key: 'Font', value: config.design.typography },
    { key: 'Animation', value: config.design.animation },
    { key: 'Sections', value: config.sections.join(', ') },
    { divider: true },
    { key: 'SEO', value: config.seo.package },
    { key: 'Legal pages', value: config.seo.legalPages.join(', ') },
    { key: 'Analytics', value: config.stack.analytics },
    { divider: true },
    { key: 'Deployment', value: config.deployment.target },
    { key: 'Docker', value: config.deployment.generateDockerfile ? 'Yes' : 'No' },
    { key: 'CI/CD', value: config.deployment.cicd },
  ];

  for (const row of rows) {
    if ('divider' in row) {
      console.log(chalk.dim('  ─'.repeat(24)));
      continue;
    }
    console.log(`  ${chalk.dim(row.key.padEnd(14))}${chalk.white(row.value)}`);
  }

  console.log(chalk.bold.cyan('━'.repeat(50)) + '\n');

  if (options.skip) return true;

  return confirm({
    message: 'Proceed with this configuration?',
    default: true,
  });
}
