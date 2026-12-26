import { z } from 'zod';

/** Splits "answer | explanation" and insists on both halves. */
const pair = (left: string, right: string) =>
  z.string().transform((text, ctx) => {
    const at = text.lastIndexOf(' | ');
    if (at < 1 || at + 3 >= text.length) {
      ctx.addIssue({ code: 'custom', message: `needs "${left} | ${right}": ${text.slice(0, 60)}` });
      return z.NEVER;
    }
    return [text.slice(0, at).trim(), text.slice(at + 3).trim()] as const;
  });

const question = z.strictObject({
  q: z.string().min(8),
  right: pair('answer', 'why it is right'),
  wrong: z.array(pair('answer', 'why it is wrong')).min(2).max(4),
});

/** The rules every lesson file must meet. `npm run content` stops on the first broken one. */
export const lessonSchema = z.strictObject({
  title: z.string().min(3).max(70),
  summary: z.string().min(20).max(190),
  minutes: z.number().int().min(10).max(240),
  objectives: z.array(z.string().min(8)).min(3).max(5),
  scene: z.string(),
  lab: z.string(),
  secplus: z.array(z.string()).default([]),
  quiz: z.array(question).length(5),
  interview: z.strictObject({
    q: z.string().min(10),
    a: z.string().min(80),
    points: z.array(z.string().min(5)).min(2).max(5),
  }),
  cards: z.array(pair('question', 'answer')).min(5).max(9),
  checked: z.union([z.date(), z.iso.date()]).transform((d) => (typeof d === 'string' ? d : d.toISOString().slice(0, 10))),
  sources: z.array(pair('title', 'link')).min(2),
});

export const examSchema = z.strictObject({ questions: z.array(question).min(8) });

export type Choice = { text: string; why: string; correct: boolean };
export type Question = { id: string; lesson: string | null; q: string; choices: Choice[] };
export type Card = { id: string; lesson: string; q: string; a: string };
export type Source = { title: string; url: string };
export type Heading = { id: string; text: string };

export type LessonData = {
  id: string;
  module: string;
  number: number;
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  objectives: string[];
  scene: string;
  lab: string;
  secplus: string[];
  questions: Question[];
  interview: { q: string; a: string; points: string[] };
  cards: Card[];
  checked: string;
  sources: Source[];
  headings: Heading[];
};

/** The small index the browser gets on every page. */
export type LessonIndex = { id: string; slug: string; title: string; minutes: number; ready: boolean; cards: number; lab: string | null; secplus: string[] };
export type ModuleIndex = {
  id: string;
  slug: string;
  number: number | null;
  part: number;
  title: string;
  outcome: string;
  hours: number;
  asset: string;
  portfolio: { title: string; brief: string };
  examReady: boolean;
  lessons: LessonIndex[];
};
