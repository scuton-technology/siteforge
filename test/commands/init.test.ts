import os from 'node:os';
import path from 'node:path';
import fs from 'fs-extra';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { calls, resetPrompts } from '../helpers/prompts.js';
import { runInit } from '../../src/commands/init.js';
import { BRAINSTORM_PATH } from '../../src/utils/brainstorm-loader.js';
import { readProjectConfig } from '../../src/utils/project-files.js';
import { makeBrainstorm } from '../helpers/brainstorm.js';

vi.mock('@inquirer/prompts', () => import('../helpers/prompts.js').then((m) => m.fakePrompts));

const BOM = String.fromCharCode(0xfeff);
let cwd: string;

beforeEach(async () => {
  resetPrompts();
  cwd = await fs.mkdtemp(path.join(os.tmpdir(), 'siteforge-init-'));
});

afterEach(async () => {
  await fs.remove(cwd);
});

async function writeBrainstorm(content: unknown): Promise<void> {
  const file = path.join(cwd, BRAINSTORM_PATH);
  await fs.ensureDir(path.dirname(file));
  await fs.writeJson(file, content);
  await fs.writeFile(path.join(cwd, '.siteforge', 'brainstorm.md'), '# Summary', 'utf-8');
}

const base = { yes: true, timeZone: 'Asia/Baku' };

describe('runInit --yes', () => {
  it('writes a valid .siteforge.json and CLAUDE.md without prompting', async () => {
    const { projectDir, config } = await runInit({ ...base, cwd, projectName: 'demo-site' });

    expect(calls).toEqual([]);
    expect(projectDir).toBe(path.join(cwd, 'demo-site'));
    await expect(readProjectConfig(projectDir)).resolves.toEqual(config);

    const claudeMd = await fs.readFile(path.join(projectDir, 'CLAUDE.md'), 'utf-8');
    expect(claudeMd.startsWith(BOM)).toBe(true);
    expect(claudeMd).toContain('# demo-site — Siteforge Project Brief');
    expect(claudeMd).toContain('## Regional & Localization'); // AZ defaults: az, tr, en
    expect(claudeMd).toContain('@paddle/paddle-js');
  });

  it('uses the default project name when none is given', async () => {
    const { config } = await runInit({ ...base, cwd });

    expect(config.projectName).toBe('my-site');
    expect(await fs.pathExists(path.join(cwd, 'my-site', 'CLAUDE.md'))).toBe(true);
  });

  it.each([
    ['saas-az', { productType: 'saas', regional: { region: 'AZ' }, payment: { provider: 'paddle' } }],
    ['portfolio-minimal', { productType: 'portfolio', payment: { enabled: false } }],
    ['blog-mdx', { productType: 'blog', cms: { provider: 'mdx' } }],
  ])('applies the %s preset end-to-end', async (preset, expected) => {
    const { config, projectDir } = await runInit({ ...base, timeZone: 'America/New_York', cwd, projectName: 'p', preset });

    expect(config).toMatchObject(expected);
    const claudeMd = await fs.readFile(path.join(projectDir, 'CLAUDE.md'), 'utf-8');
    expect(claudeMd).not.toMatch(/undefined|\[object Object\]/);
  });

  it('rejects an unknown preset before asking anything', async () => {
    await expect(runInit({ cwd, preset: 'saas-mars' })).rejects.toThrow(/Unknown preset "saas-mars"/);
    expect(calls).toEqual([]);
  });

  it('rejects an invalid project name', async () => {
    await expect(runInit({ ...base, cwd, projectName: 'My Site' })).rejects.toThrow(/Invalid project name/);
  });

  it('refuses to overwrite an existing siteforge project', async () => {
    await runInit({ ...base, cwd, projectName: 'demo-site' });

    await expect(runInit({ ...base, cwd, projectName: 'demo-site' })).rejects.toThrow(/siteforge upgrade/);
    await expect(runInit({ ...base, cwd })).resolves.toBeDefined(); // my-site is still free
    await expect(runInit({ ...base, cwd })).rejects.toThrow(/already contains/);
  });
});

describe('runInit brainstorm handling', () => {
  it('applies a detected brainstorm and copies it into the project', async () => {
    await writeBrainstorm(makeBrainstorm());

    const { config, projectDir } = await runInit({ ...base, cwd, projectName: 'demo-site' });

    expect(config.brainstorm?.productName).toBe('Invoicely');
    expect(config.design.style).toBe('neo-brutalist');
    expect(await fs.pathExists(path.join(projectDir, BRAINSTORM_PATH))).toBe(true);
    expect(await fs.pathExists(path.join(projectDir, '.siteforge', 'brainstorm.md'))).toBe(true);
    const claudeMd = await fs.readFile(path.join(projectDir, 'CLAUDE.md'), 'utf-8');
    expect(claudeMd).toContain('## Product Context');
  });

  it('--brainstorm fails when the file is missing', async () => {
    await expect(runInit({ ...base, cwd, brainstorm: true })).rejects.toThrow(/siteforge-brainstorm/);
  });

  it('ignores an invalid brainstorm without --brainstorm, fails with it', async () => {
    await writeBrainstorm({ version: '1.0', productName: 'X' });

    const { config } = await runInit({ ...base, cwd, projectName: 'a' });
    expect(config.brainstorm).toBeUndefined();

    await expect(runInit({ ...base, cwd, projectName: 'b', brainstorm: true })).rejects.toThrow(/productType/);
  });
});
