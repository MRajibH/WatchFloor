import AxeBuilder from '@axe-core/playwright';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, seed, test } from './helpers.ts';

const out = new URL('../../out/', import.meta.url).pathname;

test('every internal link, anchor, and file exists', () => {
  const pages = readdirSync(out, { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.html') && !f.startsWith('pagefind'));
  const html = new Map(pages.map((p) => [p, readFileSync(join(out, p), 'utf8')]));
  const broken: string[] = [];
  for (const [page, text] of html) {
    for (const [, target] of text.matchAll(/<(?:a|link|script|img)[^>]*?\s(?:href|src)="([^"]+)"/g)) {
      if (/^(https?:|mailto:|data:)/.test(target!)) continue;
      const [path = '', anchor] = target!.replace(/\?.*?(?=#|$)/, '').split('#');
      const file = path === '' ? page : path.endsWith('/') ? join(path.slice(1), 'index.html') : path.slice(1);
      if (!existsSync(join(out, file))) broken.push(`${page}: ${target}`);
      else if (anchor && html.has(file) && !html.get(file)!.includes(`id="${anchor}"`)) broken.push(`${page}: ${target} (no such anchor)`);
    }
  }
  expect(broken).toEqual([]);
  expect(pages.length).toBeGreaterThan(90);
});

const templates = ['/', '/course/', '/learn/networks/', '/learn/networks/dns/', '/learn/security-core/vulnerabilities/', '/learn/cryptography/post-quantum/', '/learn/start-here/permission/', '/labs/', '/labs/first-alert/', '/review/', '/exam/computers/', '/glossary/', '/sources/', '/security-plus/', '/about/', '/toolkit/', '/toolkit/planner/', '/toolkit/portfolio/', '/toolkit/skills/', '/toolkit/job-post/', '/toolkit/cv/', '/toolkit/interview/'];
const report = (violations: { id: string; nodes: { target: unknown[] }[] }[]) => violations.map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
for (const path of templates) {
  test(`accessible in both themes: ${path}`, async ({ page }) => {
    await seed(page);
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    const dark = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    // The page itself does not change with the theme. Only the colours do.
    await page.evaluate(() => { document.documentElement.dataset.theme = 'light'; });
    await page.waitForTimeout(200);
    const light = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
    expect({ dark: report(dark.violations), light: report(light.violations) }).toEqual({ dark: [], light: [] });
  });
}

test('open labs are accessible too', async ({ page }) => {
  test.setTimeout(60_000);
  await seed(page, { lessons: { 'm00.04': { doneAt: 2 } } });
  const problems: string[] = [];
  for (const id of ['first-alert', 'real-or-fake', 'patch-first', 'the-locked-note', 'four-keys-on-the-table', 'one-nonce-two-letters', 'who-does-what', 'boot-order', 'protect-yourself', 'decode-the-note', 'subnet-drill', 'meet-the-system', 'who-has', 'first-hunt', 'sql-login', 'failed-logins', 'check-logins', 'harden-the-server', 'harden-the-laptop', 'tuesday-on-the-laptop']) {
    await page.goto(`/labs/${id}/`);
    await page.getByRole('button', { name: 'Start the lab' }).click();
    await expect(page.getByRole('button', { name: 'Start this lab again' })).toBeVisible();
    await page.waitForTimeout(400);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    problems.push(...violations.map((v) => `${id}: ${v.id}: ${v.nodes.slice(0, 2).map((n) => n.target.join(' ')).join(' | ')}`));
  }
  expect(problems).toEqual([]);
});

for (const [name, width] of [['phone', 360], ['tablet', 820]] as const) {
  test(`nothing runs off the side on a ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    const wide: string[] = [];
    for (const path of templates) {
      await page.goto(path);
      const extra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      if (extra > 0) wide.push(`${path} by ${extra}px`);
    }
    expect(wide).toEqual([]);
  });
}

test('the night shift can be won with the keyboard, and lost', async ({ page }) => {
  await seed(page);
  await page.goto('/');
  await page.getByRole('button', { name: 'Start the night shift' }).click();
  const next = page.getByRole('button', { name: 'Next event' });
  await page.getByRole('button', { name: /Cut off LF-WS-014/ }).press('Enter');
  await expect(page.getByText('LF-WS-014 looks healthy')).toBeVisible();
  for (let i = 0; i < 3; i++) await next.click();
  await page.getByRole('button', { name: /Cut off LF-WH-003/ }).press('Enter');
  await expect(page.getByText('You stopped it. One machine was affected.')).toBeVisible();
  await page.getByRole('button', { name: 'Play again' }).click();
  for (let i = 0; i < 7; i++) await next.click();
  await expect(page.getByText('The files and the backups are gone.')).toBeVisible();
});

test('the planner saves a calendar and the portfolio saves a zip', async ({ page }) => {
  await seed(page, { portfolio: { m02: '## Summary\n\nA beacon.' } });
  await page.goto('/toolkit/planner/');
  await page.getByLabel('Start date').fill('2027-01-04');
  await expect(page.getByText(/You finish around .*2027/)).toBeVisible();
  const [ics] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Save the dates/ }).click()]);
  expect(readFileSync(await ics.path(), 'utf8')).toContain('BEGIN:VCALENDAR');
  await page.goto('/toolkit/portfolio/');
  const [zip] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: /Download my portfolio/ }).click()]);
  expect(readFileSync(await zip.path()).subarray(0, 2).toString()).toBe('PK');
});

test('the job-post reader explains the example', async ({ page }) => {
  await page.goto('/toolkit/job-post/');
  await page.getByRole('button', { name: 'Show me an example' }).click();
  await expect(page.getByRole('heading', { name: 'Show proof of these' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'These help' })).toBeVisible();
});

test('the page refuses scripts that were added to it', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto('http://localhost:3000/about/');
  await page.evaluate(() => { const s = document.createElement('script'); s.textContent = 'window.hacked = true'; document.body.append(s); });
  expect(await page.evaluate(() => (window as { hacked?: boolean }).hacked)).toBeUndefined();
});
