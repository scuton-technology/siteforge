/**
 * `siteforge init` command
 *
 * Orchestrates the entire question flow (Phase 1 → 14),
 * then hands off to the generator based on chosen framework.
 */

import chalk from 'chalk';
import ora from 'ora';
import path from 'node:path';
import fs from 'fs-extra';
import { runQuestionFlow } from '../questions/index.js';
import { loadBrainstorm } from '../utils/brainstorm-loader.js';
import { loadPreset } from '../utils/presets.js';
import { generateClaudeMd } from '../generators/claude-md.js';
import type { SiteforgeConfig } from '../types/config.js';

export interface InitOptions {
  projectName?: string;
  preset?: string;
  brainstorm?: boolean;
  yes?: boolean;
  install?: boolean;
  git?: boolean;
}

export async function runInit(options: InitOptions): Promise<void> {
  // 1. Load brainstorm context if available
  const loaded = await loadBrainstorm();
  if (loaded.status === 'invalid') {
    console.warn(chalk.yellow('⚠'), `Ignoring invalid ${loaded.path}:`);
    for (const error of loaded.errors) console.warn(chalk.dim(`  - ${error}`));
  }
  const brainstorm = loaded.status === 'loaded' ? loaded.brainstorm : null;
  if (brainstorm) {
    console.log(
      chalk.green('✓'),
      chalk.dim('Brainstorm context loaded from .siteforge/brainstorm.json')
    );
    console.log(
      chalk.dim(`  Product: ${brainstorm.productName} (${brainstorm.productType})\n`)
    );
  }

  // 2. Load preset if specified
  const presetDefaults = options.preset ? await loadPreset(options.preset) : null;
  if (presetDefaults) {
    console.log(chalk.green('✓'), chalk.dim(`Preset loaded: ${options.preset}\n`));
  }

  // 3. Run the interactive question flow
  // Brainstorm + preset + regional defaults merge into initial defaults
  const config: SiteforgeConfig = await runQuestionFlow({
    projectName: options.projectName,
    brainstorm,
    presetDefaults,
    skipPrompts: options.yes ?? false,
  });

  // 4. Write output
  const projectDir = path.resolve(process.cwd(), config.projectName);

  const spinner = ora('Creating project structure...').start();

  try {
    await fs.ensureDir(projectDir);

    // Write .siteforge.json (config persistence)
    await fs.writeJson(path.join(projectDir, '.siteforge.json'), config, {
      spaces: 2,
    });
    spinner.text = 'Writing .siteforge.json...';

    // Generate scaffold based on framework
    // TODO: route to generators/nextjs, generators/astro, etc.
    spinner.text = `Scaffolding ${config.stack.framework} project...`;
    // await generateScaffold(config, projectDir);

    // Generate CLAUDE.md (the most important file)
    spinner.text = 'Generating CLAUDE.md with design tokens...';
    const claudeMd = generateClaudeMd(config);
    // UTF-8 BOM ensures Windows PowerShell Get-Content renders non-ASCII correctly
    const BOM = '\uFEFF';
    await fs.writeFile(path.join(projectDir, 'CLAUDE.md'), BOM + claudeMd, 'utf-8');

    spinner.succeed('Project created successfully!');
  } catch (err) {
    spinner.fail('Failed to create project');
    throw err;
  }

  // 5. Print next steps
  printNextSteps(config);
}

function printNextSteps(config: SiteforgeConfig): void {
  console.log('\n' + chalk.bold('Next steps:\n'));
  console.log(chalk.cyan(`  cd ${config.projectName}`));
  console.log(chalk.cyan('  claude'));
  console.log(
    chalk.dim(
      '\n  Claude Code will read CLAUDE.md and build your site section by section.\n'
    )
  );
  console.log(
    chalk.dim('  Learn more: ') +
      chalk.underline('https://github.com/scuton-technology/siteforge\n')
  );
}
