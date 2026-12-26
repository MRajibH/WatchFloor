import { z } from 'zod';

/**
 * Everything the app remembers about a learner. It lives only in this browser.
 * The same schema checks a backup file before it is restored, because a file
 * from outside is untrusted input like any other.
 */
const time = z.number().int().nonnegative();
const id = z.string().max(80);

export const lessonProgress = z.object({
  startedAt: time.optional(),
  doneAt: time.optional(),
  best: z.number().min(0).max(1).optional(),
  tries: z.number().int().nonnegative().optional(),
});

export const labProgress = z.object({
  goals: z.array(id).max(40),
  hints: z.number().int().nonnegative(),
  doneAt: time.optional(),
});

export const cardProgress = z.object({
  due: time,
  stability: z.number().nonnegative(),
  difficulty: z.number().nonnegative(),
  scheduledDays: z.number().nonnegative(),
  steps: z.number().int().nonnegative(),
  reps: z.number().int().nonnegative(),
  lapses: z.number().int().nonnegative(),
  state: z.number().int().min(0).max(3),
  last: time.optional(),
});

export const examProgress = z.object({ best: z.number().min(0).max(1), tries: z.number().int().nonnegative(), passedAt: time.optional() });

export const settingsSchema = z.object({
  theme: z.enum(['dark', 'light', 'system']),
  motion: z.enum(['system', 'full', 'reduced']),
  textScale: z.number().min(0.85).max(1.5),
});

export const plannerSchema = z.object({
  start: z.iso.date(),
  hoursPerWeek: z.number().min(1).max(60),
  target: z.string().max(80),
});

export const pledgeSchema = z.object({ name: z.string().max(80), at: time });

const longText = z.string().max(40_000);

export const cvSchema = z.object({
  name: z.string().max(120), headline: z.string().max(200), contact: z.string().max(400), summary: longText,
  skills: longText, projects: longText, experience: longText, education: longText,
});

export const dataSchema = z.object({
  lessons: z.record(id, lessonProgress),
  labs: z.record(id, labProgress),
  cards: z.record(id, cardProgress),
  exams: z.record(id, examProgress),
  notes: z.record(id, longText),
  portfolio: z.record(id, longText),
  interview: z.record(id, longText),
  days: z.record(z.iso.date(), z.number().int().nonnegative()),
  settings: settingsSchema,
  planner: plannerSchema.nullable(),
  pledge: pledgeSchema.nullable(),
  cv: cvSchema.nullable(),
});

export type ProgressData = z.infer<typeof dataSchema>;
export type LessonProgress = z.infer<typeof lessonProgress>;
export type LabProgress = z.infer<typeof labProgress>;
export type CardProgress = z.infer<typeof cardProgress>;
export type Settings = z.infer<typeof settingsSchema>;
export type Planner = z.infer<typeof plannerSchema>;
export type Cv = z.infer<typeof cvSchema>;

export const emptyData = (): ProgressData => ({
  lessons: {}, labs: {}, cards: {}, exams: {}, notes: {}, portfolio: {}, interview: {}, days: {},
  settings: { theme: 'dark', motion: 'system', textScale: 1 },
  planner: null, pledge: null, cv: null,
});

export const PASS = 0.8;
export const STORAGE_KEY = 'watchfloor';
export const DATA_VERSION = 1;
