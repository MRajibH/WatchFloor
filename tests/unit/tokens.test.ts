import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('../../src/app/globals.css', import.meta.url), 'utf8');

function tokens(block: string): Record<string, [number, number, number]> {
  const found: Record<string, [number, number, number]> = {};
  for (const m of block.matchAll(/--([\w-]+):\s*oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)/g)) found[m[1]!] = [Number(m[2]), Number(m[3]), Number(m[4])];
  return found;
}

/** OKLCH to relative luminance, as WCAG defines it. */
function luminance([L, C, H]: [number, number, number]): number {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const clamp = (x: number) => Math.min(1, Math.max(0, x));
  const r = clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s);
  const g = clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s);
  const bl = clamp(-0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s);
  return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
}
const contrast = (x: [number, number, number], y: [number, number, number]) => {
  const [hi, lo] = [luminance(x), luminance(y)].sort((p, q) => q - p) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
};

const shared = tokens(css.slice(css.indexOf('/* The amber button')));
const themes = {
  dark: { ...tokens(css.slice(css.indexOf(":root,\n[data-theme='dark']"), css.indexOf("[data-theme='light'] {"))), ...shared },
  light: { ...tokens(css.slice(css.indexOf("[data-theme='light'] {"), css.indexOf('/* The amber button'))), ...shared },
};

describe.each(Object.entries(themes))('%s theme contrast', (_, t) => {
  const surfaces = ['ink-0', 'ink-1', 'ink-2'];
  const inks = ['text', 'text-2', 'text-3', 'signal', 'hostile', 'friendly', 'ok'];
  it.each(surfaces.flatMap((s) => inks.map((i) => [i, s] as const)))('%s on %s is readable (4.5:1)', (ink, surface) => {
    expect(contrast(t[ink]!, t[surface]!)).toBeGreaterThanOrEqual(4.5);
  });
  it.each(['signal', 'hostile', 'friendly', 'ok'])('%s on its own soft background is readable', (name) => {
    expect(contrast(t[name]!, t[`${name}-soft`]!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t.text!, t[`${name}-soft`]!)).toBeGreaterThanOrEqual(4.5);
  });
  it('button text and control borders can be seen', () => {
    expect(contrast(t['on-signal']!, t['signal-fill']!)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(t['line-strong']!, t['ink-1']!)).toBeGreaterThanOrEqual(3);
    expect(contrast(t['line-strong']!, t['ink-0']!)).toBeGreaterThanOrEqual(3);
  });
});
