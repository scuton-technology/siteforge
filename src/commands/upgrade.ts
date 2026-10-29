/**
 * `siteforge upgrade` command
 *
 * Changes an existing siteforge project: add/remove sections, switch a
 * feature (payment, auth, …) on, off or to another provider, update the
 * design tokens, or just regenerate CLAUDE.md. Reuses the init phase
 * modules with the project's current values as defaults, then rewrites
 * `.siteforge.json` and `CLAUDE.md`.
 *
 * CLAUDE.md is regenerated from scratch. If it was edited by hand (it no
 * longer matches what the loaded config generates), the old file is kept
 * as CLAUDE.md.bak first.
 */

import chalk from 'chalk';
import path from 'node:path';
import fs from 'fs-extra';
import { select } from '@inquirer/prompts';
import { generateClaudeMd } from '../generators/claude-md.js';
import { askAuthDatabase } from '../questions/auth-database.js';
import { askCms } from '../questions/cms.js';
import { askDeployment } from '../questions/deployment.js';
import { askDesign } from '../questions/design.js';
import { askEmail } from '../questions/email.js';
import { askPayment } from '../questions/payment.js';
import { askRegional } from '../questions/regional.js';
import { askSections } from '../questions/sections.js';
import { askSeoLegal } from '../questions/seo-legal.js';
import { askStack } from '../questions/stack.js';
import { getRegionalDefaults } from '../utils/regional-defaults.js';
import {
  CLAUDE_FILE,
  readProjectConfig,
  readText,
  writeClaudeMd,
  writeConfig,
} from '../utils/project-files.js';
import { SITEFORGE_VERSION } from '../version.js';
import type { SiteforgeConfig } from '../types/config.js';

export type UpgradeAction = 'sections' | 'feature' | 'design' | 'regenerate';

export type UpgradeFeature =
  | 'payment'
  | 'auth-database'
  | 'cms'
  | 'email'
  | 'seo-legal'
  | 'deployment'
  | 'regional'
  | 'stack';

export interface UpgradeOptions {
  /** Project directory containing .siteforge.json (default: process.cwd()) */
  cwd?: string;
}

export interface UpgradeResult {
  action: UpgradeAction;
  config: SiteforgeConfig;
  /** Whether any answer differs from the loaded config */
  configChanged: boolean;
  /** Where a hand-edited CLAUDE.md was saved, if it was */
  backupPath: string | null;
}

export async function runUpgrade(options: UpgradeOptions = {}): Promise<UpgradeResult> {
  const cwd = options.cwd ?? process.cwd();
  const config = await readProjectConfig(cwd);

  console.log(chalk.green('✓'), `Loaded project: ${chalk.bold(config.projectName)}`);
  console.log(chalk.dim(`  Framework: ${config.stack.framework}`));
  console.log(chalk.dim(`  Sections: ${config.sections.join(', ')}\n`));

  const action = await select<UpgradeAction>({
    message: 'What do you want to change?',
    choices: [
      { name: 'Add or remove sections', value: 'sections' },
      { name: 'Enable, disable or change a feature (payment, auth, …)', value: 'feature' },
      { name: 'Update design tokens (Design Language)', value: 'design' },
      { name: 'Regenerate CLAUDE.md only', value: 'regenerate' },
    ],
  });

  const changed = await applyAction(action, config);
  const configChanged = JSON.stringify(changed) !== JSON.stringify(config);
  // CLAUDE.md is rewritten by this version, so stamp it into the config too
  const updated: SiteforgeConfig = { ...changed, version: SITEFORGE_VERSION };

  const backupPath = await backupIfHandEdited(cwd, config);
  await writeConfig(cwd, updated);
  await writeClaudeMd(cwd, updated);

  if (backupPath) {
    console.log(chalk.yellow('⚠'), `CLAUDE.md had manual edits — previous version saved to ${backupPath}`);
  }
  console.log(
    chalk.green('✓'),
    configChanged ? 'Updated .siteforge.json and regenerated CLAUDE.md' : 'Regenerated CLAUDE.md'
  );
  return { action, config: updated, configChanged, backupPath };
}

async function applyAction(action: UpgradeAction, config: SiteforgeConfig): Promise<SiteforgeConfig> {
  switch (action) {
    case 'sections':
      return {
        ...config,
        sections: await askSections({
          defaults: config.sections,
          sectionNames: config.brainstorm?.contentHints.sectionNames,
          skip: false,
        }),
      };
    case 'feature':
      return applyFeature(await askFeature(config), config);
    case 'design':
      return { ...config, design: await askDesign({ defaults: config.design, skip: false }) };
    case 'regenerate':
      return config;
  }
}

async function askFeature(config: SiteforgeConfig): Promise<UpgradeFeature> {
  const { payment, auth, database, regional, stack } = config;
  return select<UpgradeFeature>({
    message: 'Which feature?',
    choices: [
      { name: `Payment          (${payment.enabled ? payment.provider : 'off'})`, value: 'payment' },
      {
        name: `Auth & database  (${auth.enabled ? auth.provider : 'no auth'}, db: ${database.provider})`,
        value: 'auth-database',
      },
      { name: `CMS              (${config.cms.provider})`, value: 'cms' },
      { name: `Email & forms    (${config.email.provider})`, value: 'email' },
      { name: `SEO & legal      (${config.seo.package})`, value: 'seo-legal' },
      { name: `Deployment       (${config.deployment.target})`, value: 'deployment' },
      {
        name: `Region & i18n    (${regional.region}, ${regional.languages.join('/')})`,
        value: 'regional',
      },
      { name: `Stack details    (${stack.css}, ${stack.typescript ? 'TypeScript' : 'JavaScript'})`, value: 'stack' },
    ],
  });
}

async function applyFeature(feature: UpgradeFeature, config: SiteforgeConfig): Promise<SiteforgeConfig> {
  const skip = false;
  switch (feature) {
    case 'payment':
      return {
        ...config,
        payment: await askPayment({
          defaults: config.payment,
          suggestedProvider: getRegionalDefaults(config.regional.region).suggestedPayment,
          region: config.regional.region,
          productType: config.productType,
          skip,
        }),
      };
    case 'auth-database': {
      const { auth, database } = await askAuthDatabase({
        defaults: { auth: config.auth, database: config.database },
        skip,
      });
      return { ...config, auth, database };
    }
    case 'cms':
      return { ...config, cms: await askCms({ defaults: config.cms, skip }) };
    case 'email':
      return { ...config, email: await askEmail({ defaults: config.email, skip }) };
    case 'seo-legal':
      return { ...config, seo: await askSeoLegal({ defaults: config.seo, skip }) };
    case 'deployment':
      return { ...config, deployment: await askDeployment({ defaults: config.deployment, skip }) };
    case 'regional':
      return { ...config, regional: await askRegional({ defaults: config.regional, skip }) };
    case 'stack': {
      const { framework, ...current } = config.stack;
      const stack = await askStack({ defaults: current, framework, skip });
      return { ...config, stack: { ...stack, framework } };
    }
  }
}

/**
 * Saves CLAUDE.md as CLAUDE.md.bak when it differs from what the loaded
 * config generates — i.e. someone edited it by hand.
 */
async function backupIfHandEdited(cwd: string, config: SiteforgeConfig): Promise<string | null> {
  const claudePath = path.join(cwd, CLAUDE_FILE);
  if (!(await fs.pathExists(claudePath))) return null;

  if ((await readText(claudePath)) === generateClaudeMd(config)) return null;

  const backupPath = `${claudePath}.bak`;
  await fs.copy(claudePath, backupPath, { overwrite: true });
  return backupPath;
}
