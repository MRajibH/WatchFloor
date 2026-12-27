import { readFileSync } from 'node:fs';
import lessons from '../../src/generated/lessons.json' with { type: 'json' };
import { expect, saved, seed, test } from './helpers.ts';

type Q = { q: string; choices: { text: string; correct: boolean }[] };
const quizOf = (id: string) => (lessons as unknown as Record<string, { questions: Q[] }>)[id]!.questions;

test('a learner finishes a lesson with a quiz, and it is still finished after a reload', async ({ page }) => {
  await seed(page);
  await page.goto('/learn/start-here/first-alert/');
  const quiz = page.locator('section[aria-labelledby=check]');
  const questions = quizOf('m00.01');
  for (const [i, q] of questions.entries()) {
    const right = i !== 2;
    await quiz.getByRole('radio').nth(q.choices.findIndex((c) => c.correct === right)).check();
    await quiz.getByRole('button', { name: 'Check' }).click();
    await expect(quiz.getByRole('status')).toHaveText(right ? 'Correct.' : 'Not this time.');
    await quiz.getByRole('button', { name: i < 4 ? 'Next question' : 'See the result' }).click();
  }
  await expect(quiz.getByText('4 of 5 correct')).toBeVisible();
  await expect(quiz.getByText('6 cards are now in your daily review')).toBeVisible();
  await expect(page.getByText('You finished this lesson.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('You finished this lesson.')).toBeVisible();
  await page.goto('/course/');
  await expect(page.getByText(`1 of ${Object.keys(lessons).length}`)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Review 6 cards first' })).toBeVisible();
});

test('three right answers are not enough', async ({ page }) => {
  await seed(page);
  await page.goto('/learn/start-here/the-people/');
  const quiz = page.locator('section[aria-labelledby=check]');
  for (const [i, q] of quizOf('m00.02').entries()) {
    await quiz.getByRole('radio').nth(q.choices.findIndex((c) => c.correct === i < 3)).check();
    await quiz.getByRole('button', { name: 'Check' }).click();
    await quiz.getByRole('button', { name: i < 4 ? 'Next question' : 'See the result' }).click();
  }
  await expect(quiz.getByText('You need 4 of 5')).toBeVisible();
  expect((await saved(page)).cards).toEqual({});
});

test('the scene player works with buttons, the slider, and the arrow keys', async ({ page }) => {
  await seed(page, { settings: { theme: 'dark', motion: 'full', textScale: 1 } });
  await page.goto('/learn/networks/dns/');
  const scene = page.locator('[data-scene]');
  const caption = scene.locator('figcaption');
  await expect(caption).toContainText('A name');
  await scene.getByRole('button', { name: 'Next' }).click();
  await expect(caption).toContainText('Ask the root');
  await page.keyboard.press('ArrowRight');
  await expect(caption).toContainText('Ask the top level');
  await page.keyboard.press('ArrowLeft');
  await expect(caption).toContainText('Ask the root');
  await scene.getByRole('slider', { name: 'Step' }).fill('5');
  await expect(caption).toContainText('Why defenders love DNS');
  await expect(scene.getByRole('button', { name: 'Start again' })).toBeVisible();
});

test('daily review shows a card, takes an answer with the keyboard, and moves on', async ({ page }) => {
  const card = { due: 1, stability: 0, difficulty: 0, scheduledDays: 0, steps: 0, reps: 0, lapses: 0, state: 0 };
  await seed(page, { cards: { 'm00.01.c1': card, 'm00.01.c2': { ...card, due: 2 } } });
  await page.goto('/review/');
  await expect(page.getByText('2 left today')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByText('How well did you remember it?')).toBeVisible();
  await page.keyboard.press('4');
  await expect(page.getByText('1 left today')).toBeVisible();
  await page.getByRole('button', { name: 'Show the answer' }).click();
  await page.getByRole('button', { name: /Easy/ }).click();
  await expect(page.getByText('Done. You reviewed 2 cards.')).toBeVisible();
});

test('passing a module exam finishes its lessons', async ({ page }) => {
  await seed(page);
  await page.goto('/exam/start-here/');
  await page.getByRole('button', { name: 'Start the exam' }).click();
  const answers = new Map<string, string>();
  const extra = JSON.parse(readFileSync(new URL('../../src/generated/exams.json', import.meta.url), 'utf8')) as Record<string, Q[]>;
  const plain = (t: string) => t.replace(/[`*]/g, '');
  for (const q of [...extra.m00!, ...Object.values(lessons as unknown as Record<string, { module: string; questions: Q[] }>).filter((l) => l.module === 'm00').flatMap((l) => l.questions)]) answers.set(plain(q.q), plain(q.choices.find((c) => c.correct)!.text));
  for (let i = 0; i < 15; i++) {
    const text = (await page.locator('fieldset legend').innerText()).trim();
    await page.locator('fieldset label', { hasText: answers.get(text)! }).first().click();
    await page.getByRole('button', { name: i < 14 ? 'Next question' : 'Finish the exam' }).click();
  }
  await expect(page.getByText('15 of 15 correct')).toBeVisible();
  const state = await saved(page);
  expect(Object.keys(state.lessons!)).toHaveLength(6);
  expect(Object.keys(state.cards!).length).toBeGreaterThan(30);
});

test('nothing typed on a slow connection is lost', async ({ page }) => {
  // The page arrives first, and the scripts a second later.
  await page.route('**/_next/static/**/*.js', async (route) => { await new Promise((go) => setTimeout(go, 1000)); await route.continue(); });
  await page.goto('/learn/networks/layers/', { waitUntil: 'commit' });
  const note = page.locator('#notes');
  await note.waitFor();
  await expect(note).not.toBeEditable();
  await expect(page.getByRole('radio').first()).toBeDisabled();
  await expect(note).toBeEditable({ timeout: 10_000 });
  await note.fill('Written as soon as it was possible.');
  expect((await saved(page)).notes).toEqual({ 'm02.02': 'Written as soon as it was possible.' });
});

test('notes, theme, backup, and restore', async ({ page }) => {
  await page.goto('/learn/networks/layers/');
  await page.getByLabel('Write the one thing you want to remember').fill('Check from the bottom up.');
  await page.getByRole('button', { name: 'Settings' }).click();
  await page.getByText('Light', { exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup' }).click()]);
  const file = await download.path();
  await page.getByRole('button', { name: 'Delete all progress' }).click();
  await page.getByRole('button', { name: 'Delete everything' }).click();
  expect((await saved(page)).notes).toEqual({});
  await page.locator('input[type=file]').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('{"app":"else"}') });
  await expect(page.getByText('This file is not a Watchfloor backup.')).toBeVisible();
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.getByText('Backup restored.')).toBeVisible();
  expect((await saved(page)).notes).toEqual({ 'm02.02': 'Check from the bottom up.' });
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
});

test('search finds lessons, terms, and words inside the text', async ({ page }) => {
  await page.goto('/course/');
  await page.keyboard.press('/');
  await page.getByRole('searchbox').fill('beacon');
  const box = page.getByRole('dialog');
  await expect(box.getByText('In the text')).toBeVisible();
  await expect(box.getByRole('link', { name: /Beacon/ }).first()).toBeVisible();
  await page.getByRole('searchbox').fill('dns');
  await box.getByRole('link', { name: /DNS, the internet/ }).first().click();
  await expect(page).toHaveURL(/\/learn\/networks\/dns\//);
});

test('glossary words explain themselves with the keyboard', async ({ page }) => {
  await page.goto('/learn/start-here/first-alert/');
  await page.getByRole('button', { name: 'log', exact: true }).focus();
  await expect(page.getByRole('tooltip')).toContainText('A diary that a system keeps');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('tooltip')).toHaveCount(0);
});
