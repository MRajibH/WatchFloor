import { DATA_VERSION, type ProgressData, dataSchema, emptyData } from './types.ts';

const MAX_BYTES = 8_000_000;

export function makeBackup(data: ProgressData, now: number): { name: string; text: string } {
  const day = new Date(now).toISOString().slice(0, 10);
  return {
    name: `watchfloor-backup-${day}.json`,
    text: JSON.stringify({ app: 'watchfloor', version: DATA_VERSION, savedAt: new Date(now).toISOString(), data }, null, 2),
  };
}

export type Restore = { ok: true; data: ProgressData; savedAt: string | null } | { ok: false; problem: string };

/** Reads a backup file. Anything unexpected is refused and nothing is changed. */
export function readBackup(text: string): Restore {
  if (text.length > MAX_BYTES) return { ok: false, problem: 'This file is too large to be a Watchfloor backup.' };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, problem: 'This file is not a Watchfloor backup. It could not be read as JSON.' };
  }
  if (typeof raw !== 'object' || raw === null || (raw as { app?: unknown }).app !== 'watchfloor') {
    return { ok: false, problem: 'This file is not a Watchfloor backup.' };
  }
  const { version, data, savedAt } = raw as { version?: unknown; data?: unknown; savedAt?: unknown };
  if (typeof version !== 'number' || version > DATA_VERSION) {
    return { ok: false, problem: 'This backup comes from a newer version of the course. Reload the page and try again.' };
  }
  const parsed = dataSchema.safeParse({ ...emptyData(), ...(typeof data === 'object' ? data : {}) });
  if (!parsed.success) return { ok: false, problem: 'This backup is damaged, so nothing was changed.' };
  return { ok: true, data: parsed.data, savedAt: typeof savedAt === 'string' ? savedAt : null };
}
