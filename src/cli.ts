/**
 * Siteforge CLI
 *
 * Interactive website builder for Claude Code.
 * Ask questions → generate CLAUDE.md → let Claude Code build your site.
 */

import { Command } from 'commander';
import chalk from 'chalk';
import gradient from 'gradient-string';
import { runInit, type InitOptions } from './commands/init.js';
import { runUpgrade } from './commands/upgrade.js';

const VERSION = '0.1.1';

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
  .option('-p, --preset <preset>', 'Use a preset (saas-az, saas-global, portfolio-minimal, blog-mdx, landing-basic)')
  .option('-b, --brainstorm', 'Load from .siteforge/brainstorm.json if exists')
  .option('-y, --yes', 'Skip prompts, use defaults or brainstorm data')
  .option('--no-install', 'Skip dependency installation')
  .option('--no-git', 'Skip git initialization')
  .action(async (projectName: string | undefined, options: Omit<InitOptions, 'projectName'>) => {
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
