import { beforeEach, describe, expect, it, vi } from 'vitest';
import { makeBackup, readBackup } from '@/lib/progress/backup.ts';
import { DAY, NEW_PER_DAY, dayKey, dueCards, newCard, nextIn, streak } from '@/lib/progress/due.ts';
import { answerCard } from '@/lib/progress/review.ts';
import { dataOnly, salvage, useProgress } from '@/lib/progress/store.ts';
import { emptyData } from '@/lib/progress/types.ts';

const now = new Date(2027, 0, 4, 10, 0).getTime();

describe('daily review', () => {
  it('spaces a remembered card further apart each time', () => {
    let card = newCard(now);
    let at = now;
    const gaps: number[] = [];
    for (let i = 0; i < 6; i++) {
      card = answerCard(card, 'good', at);
      gaps.push((card.due - at) / DAY);
      at = card.due;
    }
    expect(gaps.at(-1)!).toBeGreaterThan(20);
    expect(gaps.slice(2)).toEqual([...gaps.slice(2)].sort((a, b) => a - b));
  });

  it('brings a forgotten card back the same day', () => {
    const card = answerCard(newCard(now), 'again', now);
    expect(card.due - now).toBeLessThan(DAY / 2);
  });

  it('shows due cards first and limits new ones, counting those already started today', () => {
    const cards = Object.fromEntries(Array.from({ length: 50 }, (_, i) => [`n${String(i).padStart(2, '0')}`, newCard(now)]));
    expect(dueCards(cards, now)).toHaveLength(NEW_PER_DAY);
    cards.n00 = answerCard(cards.n00!, 'easy', now);
    cards.n01 = answerCard(cards.n01!, 'easy', now);
    const today = dueCards(cards, now + 60_000);
    expect(today).toHaveLength(NEW_PER_DAY - 2);
    expect(today).not.toContain('n00');
    const later = dueCards(cards, cards.n00.due + DAY);
    expect(later.slice(0, 2).sort()).toEqual(['n00', 'n01']);
  });

  it('describes the wait in words', () => {
    expect(nextIn(now + 10 * 60_000, now)).toBe('10 min');
    expect(nextIn(now + DAY, now)).toBe('1 day');
    expect(nextIn(now + 60 * DAY, now)).toBe('2 months');
  });

  it('counts a streak without breaking it before today is studied', () => {
    const days = { [dayKey(now - DAY)]: 3, [dayKey(now - 2 * DAY)]: 1, [dayKey(now - 4 * DAY)]: 1 };
    expect(streak(days, now)).toBe(2);
    expect(streak({ ...days, [dayKey(now)]: 1 }, now)).toBe(3);
    expect(streak({}, now)).toBe(0);
  });
});

describe('store', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now });
    useProgress.getState().clearAll();
  });

  it('finishes a lesson at 4 out of 5 and not at 3 out of 5', () => {
    const s = useProgress.getState();
    s.finishQuiz('m00.01', 0.6, ['c1']);
    expect(useProgress.getState().lessons['m00.01']?.doneAt).toBeUndefined();
    expect(useProgress.getState().cards).toEqual({});
    s.finishQuiz('m00.01', 0.8, ['c1', 'c2']);
    expect(useProgress.getState().lessons['m00.01']).toMatchObject({ best: 0.8, tries: 2, doneAt: now });
    expect(Object.keys(useProgress.getState().cards)).toEqual(['c1', 'c2']);
  });

  it('keeps the best score and never resets review cards when a quiz is repeated', () => {
    const s = useProgress.getState();
    s.finishQuiz('m00.01', 1, ['c1']);
    s.saveCard('c1', answerCard(useProgress.getState().cards.c1!, 'good', now));
    const learned = useProgress.getState().cards.c1;
    s.finishQuiz('m00.01', 0.8, ['c1']);
    expect(useProgress.getState().lessons['m00.01']?.best).toBe(1);
    expect(useProgress.getState().cards.c1).toEqual(learned);
  });

  it('marks a lab done only when every goal is met', () => {
    const s = useProgress.getState();
    s.meetGoal('lab', 'a', ['a', 'b']);
    expect(useProgress.getState().labs.lab?.doneAt).toBeUndefined();
    s.meetGoal('lab', 'b', ['a', 'b']);
    s.meetGoal('lab', 'b', ['a', 'b']);
    expect(useProgress.getState().labs.lab).toMatchObject({ goals: ['a', 'b'], doneAt: now });
    s.resetLab('lab');
    expect(useProgress.getState().labs.lab).toMatchObject({ goals: [], doneAt: now });
  });

  it('testing out of a module finishes its lessons and adds their cards', () => {
    useProgress.getState().finishExam('m01', 0.9, [{ id: 'm01.01', cardIds: ['x'] }, { id: 'm01.02', cardIds: [] }]);
    const s = useProgress.getState();
    expect(s.exams.m01).toMatchObject({ best: 0.9, tries: 1, passedAt: now });
    expect(s.lessons['m01.02']?.doneAt).toBe(now);
    expect(s.cards.x).toBeDefined();
  });
});

describe('backup', () => {
  it('survives a round trip', () => {
    useProgress.getState().finishQuiz('m00.01', 1, ['c1']);
    useProgress.getState().setText('notes', 'm00.01', 'Remember: check the source address.');
    const before = dataOnly(useProgress.getState());
    const restored = readBackup(makeBackup(before, now).text);
    expect(restored).toMatchObject({ ok: true });
    if (restored.ok) expect(restored.data).toEqual(before);
  });

  it.each([
    ['not json', 'hello'],
    ['another app', '{"app":"other","version":1,"data":{}}'],
    ['a newer version', '{"app":"watchfloor","version":99,"data":{}}'],
    ['wrong types', '{"app":"watchfloor","version":1,"data":{"lessons":{"a":{"best":"<img onerror>"}}}}'],
    ['null', 'null'],
  ])('refuses %s', (_, text) => {
    expect(readBackup(text).ok).toBe(false);
  });

  it('ignores extra keys, including attempts to change the prototype', () => {
    const r = readBackup('{"app":"watchfloor","version":1,"data":{"__proto__":{"polluted":true},"extra":1}}');
    expect(r.ok).toBe(true);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    if (r.ok) expect(r.data).toEqual(emptyData());
  });

  it('keeps the healthy parts of damaged saved data', () => {
    const kept = salvage({ lessons: { 'm00.01': { doneAt: 5 } }, cards: 'broken', notes: { a: 'hi' } });
    expect(kept).toEqual({ lessons: { 'm00.01': { doneAt: 5 } }, notes: { a: 'hi' } });
  });
});
