/**
 * Reads every lesson, checks it against the rules, and writes the files the
 * app needs to src/generated. Any broken rule stops the build and names the file.
 */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { parse } from 'yaml';
import { modules } from '../content/course.ts';
import { facts, type FactId } from '../content/facts.ts';
import { glossary } from '../content/glossary.ts';
import { objectiveIds } from '../content/secplus.ts';
import type { Lab, LabMeta } from '../content/labs/types.ts';
import { examSchema, lessonSchema, type Card, type LessonData, type ModuleIndex, type Question } from '../src/lib/content/schema.ts';

const root = join(import.meta.dirname, '..');
const contentDir = join(root, 'content');
const outDir = join(root, 'src/generated');
const sceneDir = join(root, 'src/components/scene/scenes');

const errors: string[] = [];
const warnings: string[] = [];
const fail = (where: string, what: string) => void errors.push(`${where}: ${what}`);

/** Things that change over time must come from facts.ts, never from a lesson. */
const mustBeFacts: [RegExp, string][] = [
  [/\b(SY0|CS0|N10|PT0|CY0)-\d{3}\b/, 'an exam code'],
  [/ATT&CK\s+v\d+/i, 'an ATT&CK version'],
];

const usedFacts = new Set<string>();
function fillFacts(text: string, where: string): string {
  return text.replace(/\{\{([\w.]+)\}\}/g, (_, id: string) => {
    const fact = facts[id as FactId];
    if (!fact) {
      fail(where, `unknown fact {{${id}}}`);
      return '';
    }
    usedFacts.add(id);
    return fact.value;
  });
}

/** Same input, same order: keeps builds repeatable while hiding which answer is right. */
function shuffle<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    const j = (h >>> 0) % (i + 1);
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

type RawQuestion = { q: string; right: readonly [string, string]; wrong: (readonly [string, string])[] };
const toQuestion = (raw: RawQuestion, id: string, lesson: string | null, where: string): Question => ({
  id,
  lesson,
  q: fillFacts(raw.q, where),
  choices: shuffle(
    [
      { text: fillFacts(raw.right[0], where), why: fillFacts(raw.right[1], where), correct: true },
      ...raw.wrong.map(([text, why]) => ({ text: fillFacts(text, where), why: fillFacts(why, where), correct: false })),
    ],
    id,
  ),
});

const slugify = (text: string) =>
  text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '').replace(/ /g, '-');

// Labs -----------------------------------------------------------------------
const labFiles = existsSync(join(contentDir, 'labs'))
  ? readdirSync(join(contentDir, 'labs')).filter((f) => f.endsWith('.ts') && f !== 'types.ts').sort()
  : [];
const labs: Record<string, LabMeta> = {};
for (const file of labFiles) {
  const lab = ((await import(pathToFileURL(join(contentDir, 'labs', file)).href)) as { default: Lab }).default;
  const where = `content/labs/${file}`;
  if (`${lab.id}.ts` !== file) fail(where, `id "${lab.id}" does not match the file name`);
  if (new Set(lab.goals.map((g) => g.id)).size !== lab.goals.length) fail(where, 'two goals share an id');
  for (const goal of lab.goals) {
    if (goal.hints.length !== 3 || goal.hints.some((h) => h.length < 10)) fail(where, `goal "${goal.id}" needs three real hints`);
  }
  labs[lab.id] = {
    id: lab.id, title: lab.title, minutes: lab.minutes, summary: lab.summary, goals: lab.goals,
    debrief: lab.debrief, engine: lab.engine, needsPledge: lab.needsPledge ?? false,
  };
}

// Lessons --------------------------------------------------------------------
const scenes = new Set(existsSync(sceneDir) ? readdirSync(sceneDir).map((f) => f.replace(/\.tsx$/, '')) : []);
const lessons: Record<string, LessonData> = {};
const bodies: string[] = [];
const exams: Record<string, Question[]> = {};
const usedScenes = new Set<string>();
const usedLabs = new Set<string>();
const moduleFolders = readdirSync(contentDir).filter((d) => /^(m|t)\d\d-/.test(d));

for (const mod of modules) {
  const folder = moduleFolders.find((d) => d.startsWith(`${mod.id}-`));
  if (!folder) continue;
  const files = readdirSync(join(contentDir, folder)).filter((f) => f.endsWith('.mdx')).sort();
  for (const file of files) {
    const where = `content/${folder}/${file}`;
    const match = /^(\d\d)-(.+)\.mdx$/.exec(file);
    const number = Number(match?.[1]);
    const slug = match?.[2] ?? '';
    const plan = mod.lessons[number - 1];
    if (!plan || plan.slug !== slug) {
      fail(where, `does not match lesson ${number} in content/course.ts (${plan?.slug ?? 'none'})`);
      continue;
    }
    const raw = readFileSync(join(contentDir, folder, file), 'utf8');
    const front = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(raw);
    if (!front) {
      fail(where, 'has no frontmatter');
      continue;
    }
    let yaml: unknown;
    try {
      yaml = parse(front[1]!);
    } catch (error) {
      fail(where, `frontmatter is not valid YAML: ${(error as Error).message.split('\n')[0]}`);
      continue;
    }
    const checked = lessonSchema.safeParse(yaml);
    if (!checked.success) {
      for (const issue of checked.error.issues) fail(where, `${issue.path.join('.')}: ${issue.message}`);
      continue;
    }
    const meta = checked.data;
    const body = front[2]!;
    const id = `${mod.id}.${match![1]}`;

    // Rules that need the whole course to check.
    if (meta.title !== plan.title) fail(where, `title differs from course.ts: "${plan.title}"`);
    if (!scenes.has(meta.scene)) fail(where, `scene "${meta.scene}" does not exist`);
    if (!body.includes(`<Scene id="${meta.scene}"`)) fail(where, `body never shows its scene "${meta.scene}"`);
    if (!labs[meta.lab]) fail(where, `lab "${meta.lab}" does not exist`);
    if (!body.includes(`<Lab id="${meta.lab}"`)) fail(where, `body never shows its lab "${meta.lab}"`);
    usedScenes.add(meta.scene);
    usedLabs.add(meta.lab);
    for (const objective of meta.secplus) if (!objectiveIds.includes(objective)) fail(where, `unknown Security+ objective "${objective}"`);
    for (const [, term] of body.matchAll(/<Term id="([^"]+)"/g)) if (!(term! in glossary)) fail(where, `unknown glossary term "${term}"`);
    for (const [, fact] of body.matchAll(/<Fact id="([^"]+)"/g)) {
      if (!(fact! in facts)) fail(where, `unknown fact "${fact}"`);
      else usedFacts.add(fact!);
    }
    for (const [, target] of body.matchAll(/\]\(\/learn\/([^)#]+)/g)) {
      const [m, s] = target!.split('/');
      if (!modules.find((x) => x.slug === m)?.lessons.some((x) => !s || x.slug === s)) fail(where, `link to a lesson that does not exist: /learn/${target}`);
    }
    for (const [pattern, what] of mustBeFacts) {
      const hit = pattern.exec(raw);
      if (hit) fail(where, `writes ${what} by hand ("${hit[0]}"). Put it in content/facts.ts`);
    }
    if (/[\u2014]/.test(raw)) warnings.push(`${where}: uses a long dash`);

    const words = body.replace(/```[\s\S]*?```/g, ' ').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length;
    if (words < 500) warnings.push(`${where}: only ${words} words`);

    lessons[id] = {
      id, module: mod.id, number, slug,
      title: meta.title,
      summary: fillFacts(meta.summary, where),
      minutes: meta.minutes,
      objectives: meta.objectives.map((t) => fillFacts(t, where)),
      scene: meta.scene, lab: meta.lab, secplus: meta.secplus,
      questions: meta.quiz.map((q, i) => toQuestion(q, `${id}.q${i + 1}`, id, where)),
      interview: {
        q: fillFacts(meta.interview.q, where),
        a: fillFacts(meta.interview.a, where),
        points: meta.interview.points.map((t) => fillFacts(t, where)),
      },
      cards: meta.cards.map(([q, a], i): Card => ({ id: `${id}.c${i + 1}`, lesson: id, q: fillFacts(q, where), a: fillFacts(a, where) })),
      checked: meta.checked,
      sources: meta.sources.map(([title, url]) => {
        if (!/^https:\/\//.test(url)) fail(where, `source link must start with https: ${url}`);
        return { title, url };
      }),
      headings: [...body.matchAll(/^## (.+)$/gm)].map(([, text]) => ({ id: slugify(text!), text: text!.replace(/[`*]/g, '') })),
    };
    bodies.push(`  '${id}': () => import('../../content/${folder}/${file}'),`);
  }

  const examFile = join(contentDir, 'exams', `${mod.id}.yaml`);
  if (existsSync(examFile)) {
    const where = `content/exams/${mod.id}.yaml`;
    const parsed = examSchema.safeParse(parse(readFileSync(examFile, 'utf8')));
    if (!parsed.success) {
      for (const issue of parsed.error.issues) fail(where, `${issue.path.join('.')}: ${issue.message}`);
    } else {
      exams[mod.id] = parsed.data.questions.map((q, i) => toQuestion(q, `${mod.id}.x${i + 1}`, null, where));
    }
  }
}

// Things nobody uses are usually typing mistakes.
for (const scene of scenes) if (!usedScenes.has(scene)) warnings.push(`scene "${scene}" is not used by any lesson`);
for (const id of Object.keys(labs)) if (!usedLabs.has(id)) warnings.push(`lab "${id}" is not used by any lesson`);

const today = new Date().toISOString().slice(0, 10);
for (const [id, fact] of Object.entries(facts)) if (fact.reviewBy < today) warnings.push(`fact "${id}" is past its review date (${fact.reviewBy}): ${fact.url}`);

for (const warning of warnings) console.warn(`  note  ${warning}`);
if (errors.length) {
  for (const error of errors) console.error(`  ERROR ${error}`);
  console.error(`\n${errors.length} problem(s) in the course content.`);
  process.exit(1);
}

// Output ---------------------------------------------------------------------
const index: ModuleIndex[] = modules.map((mod) => ({
  id: mod.id, slug: mod.slug, number: mod.number, part: mod.part, title: mod.title, outcome: mod.outcome,
  hours: mod.hours, asset: mod.asset, portfolio: mod.portfolio,
  examReady: mod.lessons.every((_, i) => lessons[`${mod.id}.${String(i + 1).padStart(2, '0')}`]),
  lessons: mod.lessons.map((plan, i) => {
    const id = `${mod.id}.${String(i + 1).padStart(2, '0')}`;
    const ready = lessons[id];
    return {
      id, slug: plan.slug, title: plan.title, ready: Boolean(ready),
      minutes: ready?.minutes ?? Math.round((mod.hours * 60) / mod.lessons.length / 5) * 5,
      cards: ready?.cards.length ?? 0, lab: ready?.lab ?? null, secplus: ready?.secplus ?? [],
    };
  }),
}));

mkdirSync(outDir, { recursive: true });
const save = (name: string, text: string) => {
  const path = join(outDir, name);
  if (!existsSync(path) || readFileSync(path, 'utf8') !== text) writeFileSync(path, text);
};
save('lessons.json', JSON.stringify(lessons));
save('course-index.json', JSON.stringify(index));
save('cards.json', JSON.stringify(Object.values(lessons).flatMap((x) => x.cards)));
save('exams.json', JSON.stringify(exams));
save('labs.json', JSON.stringify(labs));
save('bodies.ts', `import type { ComponentType } from 'react';\n\n/** Written by scripts/build-content.ts. */\nexport const bodies: Record<string, () => Promise<{ default: ComponentType }>> = {\n${bodies.join('\n')}\n};\n`);
save('lab-loaders.ts', `import type { Lab } from '../../content/labs/types.ts';\n\n/** Written by scripts/build-content.ts. */\nexport const labLoaders: Record<string, () => Promise<{ default: Lab }>> = {\n${Object.keys(labs).map((id) => `  '${id}': () => import('../../content/labs/${id}.ts'),`).join('\n')}\n};\n`);
save('scene-loaders.ts', `import type { ComponentType } from 'react';\n\n/** Written by scripts/build-content.ts. */\nexport const sceneLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {\n${[...scenes].sort().map((id) => `  '${id}': () => import('../components/scene/scenes/${id}'),`).join('\n')}\n};\n`);

const all = Object.values(lessons);
const planned = modules.reduce((n, m) => n + m.lessons.length, 0);
console.log(`content: ${all.length} of ${planned} lessons ready, ${Object.keys(labs).length} labs, ${scenes.size} scenes, ${all.reduce((n, x) => n + x.questions.length, 0)} questions, ${all.reduce((n, x) => n + x.cards.length, 0)} cards, ${usedFacts.size} dated facts in use`);
