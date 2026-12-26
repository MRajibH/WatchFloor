import type { CardProgress } from './types.ts';

/** Which cards to show today, and how to describe the wait. Small enough to load on every page. */
export const NEW_PER_DAY = 20;
export const DAY = 86_400_000;

export const newCard = (now: number): CardProgress => ({
  due: now, stability: 0, difficulty: 0, scheduledDays: 0, steps: 0, reps: 0, lapses: 0, state: 0,
});

export const dayKey = (now: number): string => {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const endOfDay = (now: number) => new Date(now).setHours(23, 59, 59, 999);

/** Cards to show today: everything already learned that is due, then a limited number of new ones. */
export function dueCards(cards: Record<string, CardProgress>, now: number): string[] {
  const learned: [string, number][] = [];
  const fresh: [string, number][] = [];
  let startedToday = 0;
  for (const [id, card] of Object.entries(cards)) {
    if (card.reps === 0) fresh.push([id, card.due]);
    else {
      if (card.reps === 1 && card.last && dayKey(card.last) === dayKey(now)) startedToday++;
      // Cards still being learned come back within minutes. Others wait for their day.
      if (card.due <= (card.state === 2 ? endOfDay(now) : now)) learned.push([id, card.due]);
    }
  }
  const byDate = (a: [string, number], b: [string, number]) => a[1] - b[1] || a[0].localeCompare(b[0]);
  return [...learned.sort(byDate), ...fresh.sort(byDate).slice(0, Math.max(0, NEW_PER_DAY - startedToday))].map(([id]) => id);
}

/** Says when a card comes back, in words. */
export function nextIn(due: number, now: number): string {
  const minutes = Math.max(1, Math.round((due - now) / 60_000));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.round(minutes / 60);
  if (hours < 20) return `${hours} h`;
  const days = Math.max(1, Math.round((due - now) / DAY));
  if (days < 31) return days === 1 ? '1 day' : `${days} days`;
  const months = Math.round(days / 30);
  return months === 1 ? '1 month' : `${months} months`;
}

/** Days in a row with some study. Today only counts once something is done, but it does not break the run. */
export function streak(days: Record<string, number>, now: number): number {
  let count = 0;
  const d = new Date(now);
  if (!days[dayKey(d.getTime())]) d.setDate(d.getDate() - 1);
  while (days[dayKey(d.getTime())]) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}
