/**
 * `siteforge init` command
 *
 * Orchestrates the entire question flow (Phase 1 → 13), then writes the
 * project brief: `.siteforge.json` + `CLAUDE.md` (and a copy of the
 * brainstorm files when one was used). Siteforge deliberately writes no
 * site code — Claude Code builds the project from CLAUDE.md.
 */

import chalk from 'chalk';
import ora from 'ora';
import path from 'node:path';
import fs from 'fs-extra';
import { runQuestionFlow } from '../questions/index.js';
import { validateProjectName } from '../questions/project-name.js';
import { loadBrainstorm } from '../utils/brainstorm-loader.js';
import { listPresets, loadPreset } from '../utils/presets.js';
import { isSiteforgeProject, writeClaudeMd, writeConfig } from '../utils/project-files.js';
import type { BrainstormContext, DefaultsLayer, SiteforgeConfig } from '../types/config.js';

export interface InitOptions {
  projectName?: string;
  preset?: string;
  /** Require .siteforge/brainstorm.json (it is auto-detected either way) */
  brainstorm?: boolean;
  yes?: boolean;
  /** Directory the project folder is created in (default: process.cwd()) */
  cwd?: string;
  /** IANA timezone for regional defaults (default: the system timezone) */
  timeZone?: string;
}

export interface InitResult {
  projectDir: string;
  config: SiteforgeConfig;
}

interface LoadedBrainstorm {
  brainstorm: BrainstormContext;
  path: string;
}

const BRAINSTORM_FILES = ['brainstorm.json', 'brainstorm.md'];

export async function runInit(options: InitOptions): Promise<InitResult> {
  const cwd = options.cwd ?? process.cwd();
  const isTaken = (name: string): boolean => isSiteforgeProject(path.join(cwd, name));

  // 1. Validate command-line input before asking a single question
  const preset = resolvePreset(options.preset);
  if (options.projectName !== undefined) {
    assertProjectNameUsable(options.projectName, isTaken);
  }

  // 2. Load brainstorm context (required with --brainstorm, optional otherwise)
  const loaded = await resolveBrainstorm(cwd, options.brainstorm ?? false);

  // 3. Run the question flow — regional < preset < brainstorm < user input
  const config = await runQuestionFlow({
    projectName: options.projectName,
    brainstorm: loaded?.brainstorm ?? null,
    preset,
    skipPrompts: options.yes ?? false,
    timeZone: options.timeZone,
    isProjectNameTaken: isTaken,
  });

  // The default name used by --yes has not been checked yet
  assertProjectNameUsable(config.projectName, isTaken);

  // 4. Write output
  const projectDir = path.resolve(cwd, config.projectName);
  const spinner = ora('Writing .siteforge.json...').start();

  try {
    await fs.ensureDir(projectDir);
    await writeConfig(projectDir, config);

    spinner.text = 'Generating CLAUDE.md with design tokens...';
    await writeClaudeMd(projectDir, config);

    if (loaded) {
      await copyBrainstormFiles(path.dirname(loaded.path), path.join(projectDir, '.siteforge'));
    }

    spinner.succeed('Project created successfully!');
  } catch (err) {
    spinner.fail('Failed to create project');
    throw err;
  }

  // 5. Print next steps
  printNextSteps(config);
  return { projectDir, config };
}

function resolvePreset(name: string | undefined): DefaultsLayer | null {
  if (name === undefined) return null;
  const preset = loadPreset(name);
  if (!preset) {
    throw new Error(`Unknown preset "${name}". Available: ${listPresets().join(', ')}`);
  }
  console.log(chalk.green('✓'), chalk.dim(`Preset loaded: ${name}\n`));
  return preset;
}

function assertProjectNameUsable(name: string, isTaken: (name: string) => boolean): void {
  const valid = validateProjectName(name);
  if (valid !== true) {
    throw new Error(`Invalid project name "${name}": ${valid}`);
  }
  if (isTaken(name)) {
    throw new Error(
      `./${name} already contains a siteforge project. Run \`siteforge upgrade\` inside it instead.`
    );
  }
}

async function resolveBrainstorm(cwd: string, required: boolean): Promise<LoadedBrainstorm | null> {
  const result = await loadBrainstorm(cwd);

  if (result.status === 'missing') {
    if (required) {
      throw new Error(
        `--brainstorm was given but ${result.path} does not exist. Run /siteforge-brainstorm in Claude Code first.`
      );
    }
    return null;
  }

  if (result.status === 'invalid') {
    const details = result.errors.map((e) => `  - ${e}`).join('\n');
    if (required) {
      throw new Error(`Invalid ${result.path}:\n${details}`);
    }
    console.warn(chalk.yellow('⚠'), `Ignoring invalid ${result.path}:\n${chalk.dim(details)}\n`);
    return null;
  }

  console.log(chalk.green('✓'), chalk.dim(`Brainstorm context loaded from ${result.path}`));
  console.log(
    chalk.dim(`  Product: ${result.brainstorm.productName} (${result.brainstorm.productType})\n`)
  );
  return { brainstorm: result.brainstorm, path: result.path };
}

/** Copies brainstorm.json/.md next to CLAUDE.md so /siteforge in Claude Code finds them */
async function copyBrainstormFiles(sourceDir: string, targetDir: string): Promise<void> {
  if (path.resolve(sourceDir) === path.resolve(targetDir)) return;
  await fs.ensureDir(targetDir);
  for (const file of BRAINSTORM_FILES) {
    const source = path.join(sourceDir, file);
    if (await fs.pathExists(source)) {
      await fs.copy(source, path.join(targetDir, file));
    }
  }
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
