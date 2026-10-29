import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { BRAINSTORM_PATH, loadBrainstorm } from '../../src/utils/brainstorm-loader.js';
import { makeBrainstorm } from '../helpers/brainstorm.js';

let cwd: string;

beforeEach(async () => {
  cwd = await fs.mkdtemp(path.join(os.tmpdir(), 'siteforge-brainstorm-'));
});

afterEach(async () => {
  await fs.remove(cwd);
});

async function writeBrainstorm(content: string): Promise<void> {
  const file = path.join(cwd, BRAINSTORM_PATH);
  await fs.ensureDir(path.dirname(file));
  await fs.writeFile(file, content, 'utf-8');
}

describe('loadBrainstorm', () => {
  it('reports a missing file', async () => {
    const result = await loadBrainstorm(cwd);

    expect(result.status).toBe('missing');
  });

  it('loads and validates a valid file', async () => {
    const brainstorm = makeBrainstorm();
    await writeBrainstorm(JSON.stringify(brainstorm, null, 2));

    const result = await loadBrainstorm(cwd);

    expect(result).toEqual({
      status: 'loaded',
      path: path.join(cwd, BRAINSTORM_PATH),
      brainstorm,
    });
  });

  it('accepts a UTF-8 BOM (written by some Windows editors)', async () => {
    await writeBrainstorm('\uFEFF' + JSON.stringify(makeBrainstorm()));

    expect((await loadBrainstorm(cwd)).status).toBe('loaded');
  });

  it('reports malformed JSON as invalid', async () => {
    await writeBrainstorm('{ "productName": ');

    const result = await loadBrainstorm(cwd);

    expect(result.status).toBe('invalid');
    if (result.status === 'invalid') expect(result.errors[0]).toMatch(/JSON/);
  });

  it('reports schema violations as invalid', async () => {
    await writeBrainstorm(JSON.stringify(makeBrainstorm({ productType: 'blogroll' as never })));

    const result = await loadBrainstorm(cwd);

    expect(result.status).toBe('invalid');
    if (result.status === 'invalid') expect(result.errors.join('\n')).toContain('productType');
  });
});
