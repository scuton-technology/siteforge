import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITEFORGE_VERSION } from '../src/version.js';

describe('SITEFORGE_VERSION', () => {
  it('matches package.json', () => {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf-8')) as {
      version: string;
    };

    expect(SITEFORGE_VERSION).toBe(pkg.version);
  });
});
