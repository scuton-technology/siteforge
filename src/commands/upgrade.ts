/**
 * `siteforge upgrade` command
 *
 * Add new sections or features to an existing siteforge project.
 * Reads the project's .siteforge.json, asks what to add, updates config + files.
 */

import chalk from 'chalk';
import path from 'node:path';
import fs from 'fs-extra';
import type { SiteforgeConfig } from '../types/config.js';

export async function runUpgrade(): Promise<void> {
  const configPath = path.resolve(process.cwd(), '.siteforge.json');

  if (!(await fs.pathExists(configPath))) {
    console.log(
      chalk.red('✖'),
      'No .siteforge.json found in current directory.'
    );
    console.log(
      chalk.dim('  Run'),
      chalk.cyan('siteforge init'),
      chalk.dim('to create a new project first.')
    );
    process.exit(1);
  }

  const config = (await fs.readJson(configPath)) as SiteforgeConfig;

  console.log(
    chalk.green('✓'),
    `Loaded project: ${chalk.bold(config.projectName)}`
  );
  console.log(chalk.dim(`  Framework: ${config.stack.framework}`));
  console.log(chalk.dim(`  Sections: ${config.sections.join(', ')}\n`));

  // TODO: Interactive menu for upgrade actions:
  // - Add new section
  // - Enable/disable feature (auth, payment, etc.)
  // - Regenerate CLAUDE.md
  // - Update design tokens

  console.log(chalk.yellow('⚠'), 'Upgrade flow not yet implemented (v0.2.0).');
}
