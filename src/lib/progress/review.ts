import { type Card as FsrsCard, type Grade, Rating, createEmptyCard, fsrs } from 'ts-fsrs';
import type { CardProgress } from './types.ts';

/**
 * FSRS estimates when a card is about to be forgotten and brings it back just
 * before that. Only the review page loads this file. Without fuzz the same
 * answers give the same dates, which keeps the tests honest.
 */
const scheduler = fsrs({ request_retention: 0.9, enable_fuzz: false, maximum_interval: 365 });

const toFsrs = (c: CardProgress): FsrsCard => ({
  ...createEmptyCard(new Date(c.due)),
  due: new Date(c.due), stability: c.stability, difficulty: c.difficulty, scheduled_days: c.scheduledDays,
  learning_steps: c.steps, reps: c.reps, lapses: c.lapses, state: c.state,
  ...(c.last ? { last_review: new Date(c.last) } : {}),
});

const fromFsrs = (c: FsrsCard): CardProgress => ({
  due: c.due.getTime(), stability: c.stability, difficulty: c.difficulty, scheduledDays: c.scheduled_days,
  steps: c.learning_steps, reps: c.reps, lapses: c.lapses, state: c.state,
  ...(c.last_review ? { last: c.last_review.getTime() } : {}),
});

export const grades = [
  { id: 'again', label: 'Forgot', rating: Rating.Again },
  { id: 'hard', label: 'Hard', rating: Rating.Hard },
  { id: 'good', label: 'Good', rating: Rating.Good },
  { id: 'easy', label: 'Easy', rating: Rating.Easy },
] as const satisfies readonly { id: string; label: string; rating: Grade }[];
export type GradeId = (typeof grades)[number]['id'];

export function answerCard(card: CardProgress, grade: GradeId, now: number): CardProgress {
  const rating = grades.find((g) => g.id === grade)!.rating;
  return fromFsrs(scheduler.next(toFsrs(card), new Date(now), rating).card);
}
