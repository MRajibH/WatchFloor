import type { Flaw } from '../../../content/labs/types.ts';

export const deadlines = [
  { id: 'now', label: '3 days' },
  { id: 'soon', label: '14 days' },
  { id: 'month', label: '60 days' },
  { id: 'later', label: 'Next upgrade' },
] as const;
export type Deadline = (typeof deadlines)[number]['id'];

/**
 * The house rule of Lanternfish. It asks the same four questions as the US
 * directive BOD 26-04 and agrees with the examples published for it. The
 * directive has its own table with sixteen rows, and this is not a copy of it.
 */
export function deadline(f: Pick<Flaw, 'exploited' | 'exposed' | 'automatable' | 'total'>): Deadline {
  if (f.total && (f.exploited || (f.exposed && f.automatable))) return 'now';
  if (f.exploited || (f.exposed && (f.automatable || f.total))) return 'soon';
  return f.exposed || f.automatable || f.total ? 'month' : 'later';
}

/** When attackers already use a flaw that gives full control, a patch alone is not enough. */
export const lookForTraces = (f: Flaw) => f.exploited && f.total;

export type SortBy = 'id' | 'cvss' | 'epss';
export const sortFlaws = (list: Flaw[], by: SortBy) => (by === 'id' ? list : [...list].sort((a, b) => b[by] - a[by]));
export const percent = (p: number) => `${p >= 0.1 || p === 0 ? Math.round(p * 100) : Number((p * 100).toFixed(1))}%`;

/** The CVSS words, from the table in the CVSS v4.0 specification. */
export const severity = (score: number) => (score === 0 ? 'None' : score < 4 ? 'Low' : score < 7 ? 'Medium' : score < 9 ? 'High' : 'Critical');
