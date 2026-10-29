import { describe, expect, it } from 'vitest';
import { adjustBrightness, triadicColors } from '../../src/generators/palette.js';

const HEX = /^#[0-9a-f]{6}$/;

describe('adjustBrightness', () => {
  it('returns the same color for factor 0', () => {
    expect(adjustBrightness('#6366f1', 0)).toBe('#6366f1');
  });

  it('lightens toward white for positive factors', () => {
    expect(adjustBrightness('#000000', 0.5)).toBe('#808080');
    expect(adjustBrightness('#000000', 1)).toBe('#ffffff');
  });

  it('darkens toward black for negative factors', () => {
    expect(adjustBrightness('#ffffff', -0.5)).toBe('#808080');
    expect(adjustBrightness('#ffffff', -1)).toBe('#000000');
  });

  it('produces a monotonic 11-step scale of valid hex colors', () => {
    const factors = [0.95, 0.88, 0.75, 0.55, 0.25, 0, -0.15, -0.3, -0.45, -0.6, -0.75];
    const scale = factors.map((f) => adjustBrightness('#6366f1', f));
    const luminance = (hex: string): number =>
      [1, 3, 5].reduce((sum, i) => sum + parseInt(hex.slice(i, i + 2), 16), 0);

    for (const color of scale) expect(color).toMatch(HEX);
    for (let i = 1; i < scale.length; i++) {
      expect(luminance(scale[i] ?? '')).toBeLessThan(luminance(scale[i - 1] ?? ''));
    }
  });
});

describe('triadicColors', () => {
  it('rotates pure red to pure green and blue', () => {
    expect(triadicColors('#ff0000')).toEqual(['#00ff00', '#0000ff']);
  });

  it('keeps grays unchanged (no saturation to rotate)', () => {
    expect(triadicColors('#808080')).toEqual(['#808080', '#808080']);
  });

  it('returns valid, distinct hex colors for a brand color', () => {
    const [a, b] = triadicColors('#6366f1');

    expect(a).toMatch(HEX);
    expect(b).toMatch(HEX);
    expect(new Set(['#6366f1', a, b]).size).toBe(3);
  });
});
