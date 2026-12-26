import { type Page, test as base } from '@playwright/test';

/** Every test also fails if the page reports an error or blocks something with its security policy. */
export const test = base.extend<{ page: Page }>({
  page: async ({ page }, run) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    await run(page);
    if (errors.length) throw new Error(`The page reported errors:\n${errors.join('\n')}`);
  },
});
export { expect } from '@playwright/test';

type Saved = Record<string, unknown>;
export const seed = (page: Page, data: Saved = {}) =>
  page.addInitScript((state) => { if (!localStorage.getItem('watchfloor')) localStorage.setItem('watchfloor', JSON.stringify({ state, version: 1 })); }, {
    lessons: {}, labs: {}, cards: {}, exams: {}, notes: {}, portfolio: {}, interview: {}, days: {},
    settings: { theme: 'dark', motion: 'reduced', textScale: 1 }, planner: null, pledge: null, cv: null, ...data,
  });
export const saved = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem('watchfloor') ?? '{}').state as Record<string, Record<string, never>>);
export const finished = { 'm00.04': { startedAt: 1, doneAt: 2 } };
