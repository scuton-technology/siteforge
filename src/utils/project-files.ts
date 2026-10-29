/**
 * Project files siteforge owns: .siteforge.json and CLAUDE.md.
 *
 * Shared by `init` (first write) and `upgrade` (read, validate, rewrite).
 */

import path from 'node:path';
import fs from 'fs-extra';
import { generateClaudeMd } from '../generators/claude-md.js';
import { parseSiteforgeConfig } from './config-schema.js';
import type { SiteforgeConfig } from '../types/config.js';

export const CONFIG_FILE = '.siteforge.json';
export const CLAUDE_FILE = 'CLAUDE.md';

/** UTF-8 BOM so Windows PowerShell Get-Content renders non-ASCII correctly */
const BOM = String.fromCharCode(0xfeff);

export function isSiteforgeProject(dir: string): boolean {
  return fs.pathExistsSync(path.join(dir, CONFIG_FILE));
}

/** Reads a UTF-8 text file without its BOM */
export async function readText(filePath: string): Promise<string> {
  const raw = await fs.readFile(filePath, 'utf-8');
  return raw.startsWith(BOM) ? raw.slice(BOM.length) : raw;
}

/** Reads and validates `<dir>/.siteforge.json`; throws with a readable message */
export async function readProjectConfig(dir: string): Promise<SiteforgeConfig> {
  const configPath = path.join(dir, CONFIG_FILE);
  if (!(await fs.pathExists(configPath))) {
    throw new Error(
      `No ${CONFIG_FILE} found in ${dir}. Run \`siteforge init\` to create a project first.`
    );
  }

  let data: unknown;
  try {
    data = JSON.parse(await readText(configPath));
  } catch (err) {
    throw new Error(
      `${configPath} is not valid JSON: ${err instanceof Error ? err.message : String(err)}`,
      { cause: err }
    );
  }

  const parsed = parseSiteforgeConfig(data);
  if (!parsed.success) {
    throw new Error(
      [`${configPath} does not match the siteforge config schema:`, ...parsed.errors.map((e) => `  - ${e}`)].join(
        '\n'
      )
    );
  }
  return parsed.data;
}

export async function writeConfig(dir: string, config: SiteforgeConfig): Promise<void> {
  await fs.writeJson(path.join(dir, CONFIG_FILE), config, { spaces: 2 });
}

export async function writeClaudeMd(dir: string, config: SiteforgeConfig): Promise<void> {
  await fs.writeFile(path.join(dir, CLAUDE_FILE), BOM + generateClaudeMd(config), 'utf-8');
}
