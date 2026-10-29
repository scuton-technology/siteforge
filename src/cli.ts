/**
 * Siteforge CLI
 *
 * Interactive website builder for Claude Code.
 * Ask questions → generate CLAUDE.md → let Claude Code build your site.
 */

import { Command } from 'commander';
import chalk from 'chalk';
import gradient from 'gradient-string';
import { runInit } from './commands/init.js';
import { runUpgrade } from './commands/upgrade.js';
import { listPresets } from './utils/presets.js';
import { SITEFORGE_VERSION as VERSION } from './version.js';

interface InitCliOptions {
  preset?: string;
  brainstorm?: boolean;
  yes?: boolean;
}

const BANNER = `
  ███████╗██╗████████╗███████╗███████╗ ██████╗ ██████╗  ██████╗ ███████╗
  ██╔════╝██║╚══██╔══╝██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝
  ███████╗██║   ██║   █████╗  █████╗  ██║   ██║██████╔╝██║  ███╗█████╗
  ╚════██║██║   ██║   ██╔══╝  ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝
  ███████║██║   ██║   ███████╗██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗
  ╚══════╝╚═╝   ╚═╝   ╚══════╝╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝
`;

function showBanner(): void {
  console.log(gradient(['#6366f1', '#ec4899', '#f97316'])(BANNER));
  console.log(
    chalk.dim(`  Interactive website builder for Claude Code  ·  v${VERSION}\n`)
  );
}

const program = new Command();

program
  .name('siteforge')
  .description('Interactive website builder for Claude Code')
  .version(VERSION, '-v, --version', 'Show version number')
  .helpOption('-h, --help', 'Show help');

program
  .command('init')
  .argument('[project-name]', 'Project directory name')
  .description('Create a new site project with interactive prompts')
  .option('-p, --preset <preset>', `Use a preset (${listPresets().join(', ')})`)
  .option(
    '-b, --brainstorm',
    'Require .siteforge/brainstorm.json (it is used automatically when present)'
  )
  .option('-y, --yes', 'Skip prompts: use regional, preset and brainstorm defaults')
  .action(async (projectName: string | undefined, options: InitCliOptions) => {
    showBanner();
    await runInit({ projectName, ...options });
  });

program
  .command('upgrade')
  .description('Add new sections or features to an existing siteforge project')
  .action(async () => {
    showBanner();
    await runUpgrade();
  });

program.parseAsync(process.argv).catch((err: unknown) => {
  console.error(chalk.red('\n✖ Error:'), err instanceof Error ? err.message : err);
  process.exit(1);
});
