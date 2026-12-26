import { jobReadyModuleIds } from '@content/course.ts';
import { type LessonRef, allLessons, courseIndex, readyLessons } from '@/lib/content';
import type { ModuleIndex } from '@/lib/content/schema';
import type { LessonProgress } from './types.ts';

type Lessons = Record<string, LessonProgress>;
export type ModuleState = 'done' | 'started' | 'ready' | 'planned';

export const isDone = (lessons: Lessons, id: string): boolean => Boolean(lessons[id]?.doneAt);

export function moduleState(mod: ModuleIndex, lessons: Lessons): { state: ModuleState; done: number } {
  const done = mod.lessons.filter((l) => isDone(lessons, l.id)).length;
  const ready = mod.lessons.some((l) => l.ready);
  if (done === mod.lessons.length) return { state: 'done', done };
  if (done || mod.lessons.some((l) => lessons[l.id]?.startedAt)) return { state: 'started', done };
  return { state: ready ? 'ready' : 'planned', done };
}

/** The lesson to continue with: the first unfinished one in course order. */
export const continueWith = (lessons: Lessons): LessonRef | undefined => readyLessons.find((l) => !isDone(lessons, l.id));

export const jobReadyHours = courseIndex.filter((m) => jobReadyModuleIds.includes(m.id)).reduce((n, m) => n + m.hours, 0);
export const totalHours = courseIndex.reduce((n, m) => n + m.hours, 0);
export const totalLessons = allLessons.length;
