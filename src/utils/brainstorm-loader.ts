/**
 * Brainstorm Context Loader
 *
 * Reads .siteforge/brainstorm.json (produced by /siteforge-brainstorm
 * slash command in Claude Code) and returns typed BrainstormContext.
 */

import path from 'node:path';
import fs from 'fs-extra';
import type { BrainstormContext } from '../types/config.js';

const BRAINSTORM_PATH = '.siteforge/brainstorm.json';

export async function loadBrainstorm(): Promise<BrainstormContext | null> {
  const filePath = path.resolve(process.cwd(), BRAINSTORM_PATH);

  if (!(await fs.pathExists(filePath))) {
    return null;
  }

  try {
    const data = (await fs.readJson(filePath)) as BrainstormContext;

    // Minimal validation — ensure required fields exist
    if (!data.productName || !data.productType) {
      console.warn(
        '⚠ brainstorm.json is missing required fields, ignoring.'
      );
      return null;
    }

    return data;
  } catch (err) {
    console.warn(
      `⚠ Failed to parse ${BRAINSTORM_PATH}:`,
      err instanceof Error ? err.message : err
    );
    return null;
  }
}
