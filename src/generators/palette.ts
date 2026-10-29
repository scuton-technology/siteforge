/**
 * Palette Generators
 *
 * Pure color math used by the CLAUDE.md generator to expand a single
 * primary hex into a monochromatic scale or a triadic harmony.
 * Inputs are `#rrggbb` strings (validated at the prompt / config boundary).
 */

/**
 * Adjusts a hex color's brightness by a factor between -1 and 1.
 * Positive = lighter, negative = darker.
 */
export function adjustBrightness(hex: string, factor: number): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);

  const adjust = (c: number): number => {
    if (factor > 0) {
      return Math.round(c + (255 - c) * factor);
    }
    return Math.round(c * (1 + factor));
  };

  const toHex = (n: number): string =>
    Math.max(0, Math.min(255, n)).toString(16).padStart(2, '0');

  return `#${toHex(adjust(r))}${toHex(adjust(g))}${toHex(adjust(b))}`;
}

/**
 * Returns two hex colors at 120° and 240° on the color wheel from input.
 */
export function triadicColors(hex: string): [string, string] {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;

  // Convert RGB → HSL
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  // Rotate hue by 120° and 240°
  const h2 = (h + 1 / 3) % 1;
  const h3 = (h + 2 / 3) % 1;

  const hslToHex = (hh: number, ss: number, ll: number): string => {
    const hue2rgb = (p: number, q: number, t: number): number => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };
    let rr = ll;
    let gg = ll;
    let bb = ll;
    if (ss !== 0) {
      const q = ll < 0.5 ? ll * (1 + ss) : ll + ss - ll * ss;
      const p = 2 * ll - q;
      rr = hue2rgb(p, q, hh + 1 / 3);
      gg = hue2rgb(p, q, hh);
      bb = hue2rgb(p, q, hh - 1 / 3);
    }
    const toHex = (n: number): string =>
      Math.round(n * 255).toString(16).padStart(2, '0');
    return `#${toHex(rr)}${toHex(gg)}${toHex(bb)}`;
  };

  return [hslToHex(h2, s, l), hslToHex(h3, s, l)];
}
