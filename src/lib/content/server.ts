import 'server-only';
import type { ComponentType } from 'react';
import type { LabMeta } from '@content/labs/types.ts';
import { bodies } from '@/generated/bodies';
import exams from '@/generated/exams.json';
import labs from '@/generated/labs.json';
import lessons from '@/generated/lessons.json';
import type { LessonData, Question } from './schema.ts';

/** Full lesson content. Only used while pages are being built, so it never adds to a download. */
export const lessonData = lessons as unknown as Record<string, LessonData>;
export const labMeta = labs as unknown as Record<string, LabMeta>;
export const examExtras = exams as unknown as Record<string, Question[]>;

export async function lessonBody(id: string): Promise<ComponentType> {
  const load = bodies[id];
  if (!load) throw new Error(`No lesson body for ${id}`);
  return (await load()).default;
}
