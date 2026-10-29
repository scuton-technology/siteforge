/**
 * Brainstorm Context Loader
 *
 * Reads .siteforge/brainstorm.json (produced by /siteforge-brainstorm
 * slash command in Claude Code) and validates it against the brainstorm
 * schema. The caller decides whether a missing/invalid file is fatal
 * (`--brainstorm`) or just ignored with a warning (auto-detection).
 */

import path from 'node:path';
import fs from 'fs-extra';
import { parseBrainstorm } from './config-schema.js';
import type { BrainstormContext } from '../types/config.js';

export const BRAINSTORM_PATH = '.siteforge/brainstorm.json';

export type BrainstormLoadResult =
  | { status: 'missing'; path: string }
  | { status: 'invalid'; path: string; errors: string[] }
  | { status: 'loaded'; path: string; brainstorm: BrainstormContext };

export async function loadBrainstorm(cwd: string = process.cwd()): Promise<BrainstormLoadResult> {
  const filePath = path.resolve(cwd, BRAINSTORM_PATH);

  if (!(await fs.pathExists(filePath))) {
    return { status: 'missing', path: filePath };
  }

  let data: unknown;
  try {
    // Strip a UTF-8 BOM — some Windows editors add one and JSON.parse rejects it
    const raw = (await fs.readFile(filePath, 'utf-8')).replace(/^\uFEFF/, '');
    data = JSON.parse(raw);
  } catch (err) {
    return {
      status: 'invalid',
      path: filePath,
      errors: [`Invalid JSON: ${err instanceof Error ? err.message : String(err)}`],
    };
  }

  const parsed = parseBrainstorm(data);
  if (!parsed.success) {
    return { status: 'invalid', path: filePath, errors: parsed.errors };
  }
  return { status: 'loaded', path: filePath, brainstorm: parsed.data };
}
