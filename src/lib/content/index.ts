import raw from '@/generated/course-index.json';
import type { LessonIndex, ModuleIndex } from './schema.ts';

/** The light course index: titles, order, and what is ready. Safe to use in the browser. */
export const courseIndex = raw as ModuleIndex[];

export type LessonRef = LessonIndex & { module: ModuleIndex };

const byId = new Map<string, LessonRef>();
for (const mod of courseIndex) for (const lesson of mod.lessons) byId.set(lesson.id, { ...lesson, module: mod });

export const allLessons: LessonRef[] = [...byId.values()];
export const readyLessons: LessonRef[] = allLessons.filter((l) => l.ready);

export const findLesson = (id: string): LessonRef | undefined => byId.get(id);
export const findModule = (slug: string): ModuleIndex | undefined => courseIndex.find((m) => m.slug === slug || m.id === slug);

export const lessonHref = (lesson: LessonRef): string => `/learn/${lesson.module.slug}/${lesson.slug}/`;
export const moduleHref = (mod: ModuleIndex): string => `/learn/${mod.slug}/`;
export const moduleLabel = (mod: ModuleIndex): string => (mod.number === null ? 'Track' : `Module ${mod.number}`);

/** The next lesson that exists, in course order. */
export function nextReady(id: string): LessonRef | undefined {
  const at = allLessons.findIndex((l) => l.id === id);
  return allLessons.slice(at + 1).find((l) => l.ready);
}
