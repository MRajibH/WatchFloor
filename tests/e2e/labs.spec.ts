import type { Page } from '@playwright/test';
import apiLab from '../../content/labs/ask-the-service.ts';
import functionsLab from '../../content/labs/careful-functions.ts';
import pythonLab from '../../content/labs/failed-logins.ts';
import scriptLab from '../../content/labs/check-logins.ts';
import hardenLab from '../../content/labs/harden-the-server.ts';
import huntLab from '../../content/labs/first-hunt.ts';
import laptopLab from '../../content/labs/harden-the-laptop.ts';
import gitLab from '../../content/labs/no-secrets-on-github.ts';
import peopleLab from '../../content/labs/people-and-accounts.ts';
import regexLab from '../../content/labs/pull-out-the-indicators.ts';
import reviewLab from '../../content/labs/review-the-code.ts';
import projectLab from '../../content/labs/signin-report.ts';
import statusLab from '../../content/labs/status-line.ts';
import inboxLab from '../../content/labs/real-or-fake.ts';
import mfaLab from '../../content/labs/who-has-no-mfa.ts';
import patchLab from '../../content/labs/patch-first.ts';
import doorLab from '../../content/labs/the-doorkeeper.ts';
import restoreLab from '../../content/labs/restore-the-rates.ts';
import { deadline, deadlines } from '../../src/lib/engines/patch.ts';
import eventLab from '../../content/labs/tuesday-on-the-laptop.ts';
import alarmLab from '../../content/labs/which-alarm.ts';
import crackLab from '../../content/labs/crack-our-own-list.ts';
import sealLab from '../../content/labs/the-locked-note.ts';
import keysLab from '../../content/labs/four-keys-on-the-table.ts';
import streamLab from '../../content/labs/one-nonce-two-letters.ts';
import warnLab from '../../content/labs/why-the-site-warns.ts';
import auditLab from '../../content/labs/audit-before-monday.ts';
import { expect, finished, seed, test } from './helpers.ts';

const open = async (page: Page, id: string, data = {}) => {
  await seed(page, { lessons: finished, ...data });
  await page.goto(`/labs/${id}/`);
  await page.getByRole('button', { name: 'Start the lab' }).click();
};
const done = (page: Page) => expect(page.getByText('Lab finished.')).toBeVisible({ timeout: 25_000 });

test('alert desk: evidence, decision, action, and note', async ({ page }) => {
  await open(page, 'first-alert');
  await expect(page.getByText('You have 0.')).toBeVisible();
  for (const name of ['Laptop updates', 'Sign-in log', 'Ask Amara', 'After the sign-in']) await page.getByRole('button', { name }).click();
  await page.getByRole('button', { name: /False alarm/ }).click();
  await expect(page.getByText('Check that against the evidence')).toBeVisible();
  await page.getByRole('button', { name: /Real attack/ }).click();
  await page.getByRole('button', { name: /End all sessions/ }).click();
  await page.getByLabel(/Write three or four sentences/).fill('At 08:47 Amara was at the desk while 198.51.100.23 signed in. I reset the password and told Priya.');
  await done(page);
});

test('terminal: find, record, and stop the odd process', async ({ page }) => {
  await open(page, 'find-the-odd-process');
  const line = page.getByLabel(/Command line/);
  for (const c of ['ps aux', 'ls -la /tmp/.cache', 'sha256sum /tmp/.cache/kworkerd', 'sudo kill 1077']) { await line.fill(c); await line.press('Enter'); }
  await page.getByLabel(/PID of the process/).fill('999');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(page.getByText('Not that one. Look again.')).toBeVisible();
  await page.getByLabel(/PID of the process/).fill('1077');
  await page.getByRole('button', { name: 'Check' }).click();
  await done(page);
  await line.press('ArrowUp');
  await expect(line).toHaveValue('sudo kill 1077');
});

test('packet viewer: filter, choose, and answer the beacon case', async ({ page }) => {
  await open(page, 'the-quiet-beacon');
  const filter = page.getByLabel('Display filter');
  await filter.fill('ip.dst = 1');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('I cannot read the filter from here')).toBeVisible();
  await filter.fill('ip.dst == 198.51.100.66 && tcp.flags.syn == 1 && tcp.flags.ack == 0');
  await page.getByRole('button', { name: 'Apply' }).click();
  await expect(page.getByText('Showing 6 of 42 packets')).toBeVisible();
  await page.getByRole('button', { name: 'Clear' }).click();
  await page.getByRole('button', { name: 'Open packet 32' }).click();
  await page.getByRole('button', { name: 'Use packet 32' }).click();
  for (const [label, text] of [[/unknown address/, '198.51.100.66'], [/name was looked up/, 'cdn-sync.example'], [/How many seconds/, '300'], [/Which file/, 'stock-list.csv']] as const) { const box = page.getByLabel(label); await box.fill(text); await box.press('Enter'); }
  await done(page);
});

test('encoder bench: peel two layers', async ({ page }) => {
  await open(page, 'decode-the-note', { labs: { 'decode-the-note': { goals: ['n1', 'n2', 'n3'], hints: 0 } } });
  await page.getByRole('button', { name: 'Base64' }).click();
  await expect(page.getByText(/not complete Base64|not text/)).toBeVisible();
  await page.getByRole('button', { name: 'Hex' }).click();
  await page.getByRole('button', { name: 'Base64' }).click();
  await expect(page.getByText('call 198.51.100.66 every 5 min')).toBeVisible();
  await done(page);
});

test('SIEM console: every question can be answered, and mistakes are explained', async ({ page }) => {
  await open(page, 'first-hunt');
  const editor = page.getByLabel('KQL query');
  await editor.fill('SigninEvent | take 5');
  await page.getByRole('button', { name: 'Run query' }).click();
  await expect(page.getByText(/There is no table called SigninEvent.*SigninEvents/)).toBeVisible();
  for (const [i, t] of huntLab.engine === 'siem' ? huntLab.tasks.entries() : []) {
    await page.getByRole('button', { name: `Question ${i + 1}` }).click();
    await editor.fill(t.solution);
    await editor.press('Shift+Enter');
    await expect(page.getByText('That answers the question.')).toBeVisible();
  }
  await done(page);
});

test('Python runs in the browser, and an endless loop can be stopped', async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, 'failed-logins');
  const editor = page.getByLabel('Python code');
  const run = page.getByRole('button', { name: 'Run' });
  await expect(run).toBeEnabled({ timeout: 30_000 });
  await editor.fill('while True:\n    pass');
  await run.click();
  await page.getByRole('button', { name: 'Stop' }).click();
  await expect(page.getByText('Stopped.')).toBeVisible();
  await editor.fill('print(1 / 0)');
  await run.click();
  await expect(page.getByText('ZeroDivisionError')).toBeVisible({ timeout: 30_000 });
  await editor.fill(pythonLab.engine === 'python' ? pythonLab.solution : '');
  await run.click();
  await done(page);
});

test('web sandbox: break in, repair, retest, and find the trace', async ({ page }) => {
  await open(page, 'sql-login');
  const go = page.getByRole('button', { name: 'Sign in' });
  await expect(go).toBeEnabled({ timeout: 20_000 });
  await go.click();
  await expect(page.getByText('Wrong username or password')).toBeVisible();
  await page.getByLabel('Username').fill("'");
  await go.click();
  await expect(page.getByText(/Server error/)).toBeVisible();
  await page.getByLabel('Username').fill("admin' -- ");
  await go.click();
  await expect(page.getByText('Signed in as admin (administrator)')).toBeVisible();
  await page.getByLabel('Use the fixed version').check();
  await go.click();
  await expect(page.getByText('Wrong username or password')).toBeVisible();
  await page.locator('li', { hasText: 'result=success' }).getByRole('button', { name: 'Report' }).click();
  await done(page);
});

test('attack labs stay locked until the lesson on permission is finished', async ({ page }) => {
  await seed(page);
  await page.goto('/labs/sql-login/');
  await expect(page.getByText('It opens after you finish')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Start the lab' })).toHaveCount(0);
});

test('sorting, ordering, and subnet labs work with the keyboard', async ({ page }) => {
  await open(page, 'boot-order');
  await page.getByRole('button', { name: 'Check the order' }).press('Enter');
  await expect(page.getByText(/of 7 are in the right place/)).toBeVisible();
  await page.goto('/labs/subnet-drill/');
  await page.getByRole('button', { name: 'Start the lab' }).press('Enter');
  await page.getByLabel('Your answer').fill('1');
  await page.getByLabel('Your answer').press('Enter');
  await expect(page.getByText(/The answer is/)).toBeVisible();
  await page.goto('/labs/private-or-public/');
  await page.getByRole('button', { name: 'Start the lab' }).press('Enter');
  for (let i = 0; i < 10; i++) await page.getByRole('button', { name: 'Private', exact: true }).press('Enter');
  await expect(page.getByText(/4 of 10 right the first time/)).toBeVisible();
});

test('script lab: run the start, use an argument, and finish with the solution', async ({ page }) => {
  await open(page, 'check-logins');
  const editor = page.getByLabel('The script check-logins.sh');
  await page.getByRole('button', { name: 'Run the script' }).click();
  await expect(page.getByText('Checked: /var/log/auth.log')).toBeVisible();
  await editor.fill('if true; then echo');
  await editor.press('Shift+Enter');
  await expect(page.getByText(/syntax error/)).toBeVisible();
  await editor.fill(scriptLab.engine === 'script' ? scriptLab.solution : '');
  await page.getByRole('button', { name: './check-logins.sh missing.log' }).click();
  await expect(page.getByText('Cannot read missing.log')).toBeVisible();
  await expect(page.locator('pre').getByText('exit code 1')).toBeVisible();
  await page.getByLabel('With this after its name').fill('');
  await page.getByRole('button', { name: 'Run the script' }).click();
  await expect(page.getByText('WARNING: 198.51.100.77 failed 212 times')).toBeVisible();
  await done(page);
});

test('terminal: harden the server from 1 of 8 to 8 of 8', async ({ page }) => {
  await open(page, 'harden-the-server');
  const line = page.getByLabel(/Command line/);
  await line.fill('sudo ufw enable');
  await line.press('Enter');
  await expect(page.getByText(/you would lock yourself out/)).toBeVisible();
  for (const goal of hardenLab.goals) for (const [, c] of goal.hints[2].matchAll(/`([^`]+)`/g)) { await line.fill(c!); await line.press('Enter'); }
  await expect(page.getByText('> 8 of 8 checks passed')).toBeVisible();
  await done(page);
});

test('PowerShell: harden the laptop from 1 of 8 to 8 of 8', async ({ page }) => {
  await open(page, 'harden-the-laptop');
  const line = page.getByLabel(/Command line/);
  await line.fill('Get-Proces');
  await line.press('Enter');
  await expect(page.getByText(/is not recognized[\s\S]*Similar names on this practice computer: Get-Process/)).toBeVisible();
  // Tab completes a command, then a path with a blank in it, in quotation marks.
  await line.fill('Get-LocalGroupM');
  await line.press('Tab');
  await expect(line).toHaveValue('Get-LocalGroupMember ');
  await line.fill('Get-ChildItem C:\\Program');
  await line.press('Tab');
  await line.press('Tab');
  await expect(line).toHaveValue(/Program/);
  for (const goal of laptopLab.goals) for (const [, c] of goal.hints[2].matchAll(/`([^`]+)`/g)) { await line.fill(c!); await line.press('Enter'); }
  await expect(page.getByText(/^8 of 8 checks passed\s+=>/m)).toBeVisible();
  await done(page);
});

test('event viewer: filter, open, and answer, with the mouse and the keyboard', async ({ page }) => {
  await open(page, 'tuesday-on-the-laptop');
  await expect(page.getByText('68 of 68 events')).toBeVisible();
  const ids = page.getByLabel('Event IDs');
  await ids.fill('46x');
  await page.getByRole('button', { name: 'Filter' }).click();
  await expect(page.getByText(/I cannot read “46x”/)).toBeVisible();
  for (const [i, t] of eventLab.tasks.entries()) {
    await page.getByRole('button', { name: 'Clear' }).click();
    const quoted = [...eventLab.goals[i]!.hints[2].matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
    if (t.kind === 'filter') { await ids.fill(quoted[0]!); await ids.press('Enter'); await expect(page.getByText(`${t.shows.length} of 68 events`)).toBeVisible(); }
    if (t.kind === 'answer') { const box = page.getByLabel(t.prompt); await box.fill(quoted.find((q) => t.accept.test(q))!); await box.press('Enter'); }
    if (t.kind === 'select') { await page.getByRole('button', { name: new RegExp(`^Open event ${t.accept[0]},`) }).press('Enter'); await page.getByRole('button', { name: `Use event ${t.accept[0]}` }).first().click(); }
  }
  await done(page);
});

// Every Python lab is finished once in a real browser, with the Python that learners get.
for (const lab of [statusLab, alarmLab, peopleLab, functionsLab, regexLab, apiLab, projectLab, reviewLab, doorLab, crackLab]) {
  test(`Python lab: ${lab.id} starts open and can be finished`, async ({ page }) => {
    test.setTimeout(45_000);
    await open(page, lab.id);
    const run = page.getByRole('button', { name: 'Run', exact: true });
    await expect(run).toBeEnabled({ timeout: 30_000 });
    await run.click();
    await expect(page.getByText('Press Run to see what your program prints.')).toHaveCount(0);
    await expect(page.getByText('Done: ')).toHaveCount(0);
    // The second run must not remember anything of the first.
    for (let i = 0; i < 2; i++) { await page.getByLabel('Python code').fill(lab.engine === 'python' ? lab.solution : ''); await expect(run).toBeEnabled(); await run.click(); }
    await done(page);
  });
}

test('Git: publish the tool, and get past push protection after a mistake', async ({ page }) => {
  await open(page, 'no-secrets-on-github');
  const line = page.getByLabel(/Command line/);
  const type = async (c: string) => { await line.fill(c); await line.press('Enter'); };
  for (const goal of gitLab.goals.slice(0, 5)) for (const [, c] of goal.hints[2].matchAll(/`([^`]+)`/g)) await type(c!);
  for (const c of ['git switch -c intel-lookup', 'cp ~/drafts/lookup.py .', 'git add lookup.py', 'git commit -m "Look up addresses"', 'git remote add origin https://github.com/trainee/signin-report.git', 'git push -u origin intel-lookup']) await type(c);
  await expect(page.getByText(/Push cannot contain secrets[\s\S]*lookup\.py:4/)).toBeVisible();
  for (const c of [`sed -i 's/^KEY = .*/KEY = os.environ["INTEL_KEY"]/' lookup.py`, 'git add lookup.py', 'git commit --amend --no-edit', 'git switch main', 'git merge intel-lookup', 'git push -u origin main']) await type(c);
  await expect(page.getByText(/\[new branch\] {6}main -> main/)).toBeVisible();
  await done(page);
});

test('phishing inspector: look closer, mark the signs, and decide', async ({ page }) => {
  await open(page, 'real-or-fake');
  const list = page.getByRole('list', { name: 'Messages' });
  for (const m of inboxLab.messages) {
    await list.getByRole('button', { name: new RegExp(m.subject.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }).click();
    for (const c of m.clues) {
      if (c.closer) { await page.getByRole('button', { name: `Look closer: ${c.label}` }).click(); await expect(page.getByText(c.closer)).toBeVisible(); }
      if (c.sign) await page.getByRole('checkbox', { name: `Warning sign: ${c.label}` }).check();
    }
    await page.getByRole('group', { name: 'Your decision' }).getByRole('button', { name: inboxLab.verdicts.find((v) => v.id === m.verdict)!.label }).click();
    await expect(page.getByText('Right: ')).toBeVisible();
  }
  await expect(page.getByText('7 of 7 decisions were right.')).toBeVisible();
  await done(page);
});

test('phishing inspector: on a phone, calling everything an attack does not finish the lab', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await open(page, 'real-or-fake');
  for (const [i] of inboxLab.messages.entries()) {
    await page.getByRole('button', { name: inboxLab.verdicts[0]!.label }).click();
    if (i < inboxLab.messages.length - 1) { await page.getByRole('button', { name: 'Next message' }).click(); await expect(page.getByRole('heading', { name: inboxLab.messages[i + 1]!.subject })).toBeInViewport(); }
  }
  await expect(page.getByText('4 of 7 decisions were right.')).toBeVisible();
  await expect(page.getByText('Lab finished.')).toHaveCount(0);
  await page.getByRole('button', { name: 'Start this lab again' }).click();
  await expect(page.getByText(/decisions were right/)).toHaveCount(0);
});

test('patch board: sort, give deadlines, correct a mistake, and defend the order', async ({ page }) => {
  await open(page, 'patch-first');
  await page.getByRole('button', { name: 'CVSS', exact: true }).click();
  const check = page.getByRole('button', { name: 'Check the plan' });
  await expect(check).toBeDisabled();
  const give = (id: string, label: string) => page.getByRole('group', { name: `Deadline for ${id}` }).getByRole('button', { name: label }).click();
  // First by score alone: everything from 9.0 on is urgent, the rest can wait.
  for (const f of patchLab.flaws) await give(f.id, f.cvss >= 9 ? '3 days' : 'Next upgrade');
  await check.click();
  await expect(page.getByText('4 of 10 deadlines follow the rule.')).toBeVisible();
  await expect(page.getByText('Defend your order')).toHaveCount(0);
  for (const f of patchLab.flaws) await give(f.id, deadlines.find((d) => d.id === deadline(f))!.label);
  await check.click();
  await expect(page.getByText('10 of 10 deadlines follow the rule.')).toBeVisible();
  await page.getByRole('button', { name: patchLab.question.options.find((o) => !o.correct)!.label }).click();
  await page.getByRole('button', { name: patchLab.question.options.find((o) => o.correct)!.label }).click();
  await page.getByLabel(/Write to Ingrid/).fill(patchLab.memo.example);
  await done(page);
});

test('backups, sign-ins, and certificates: four command-line labs can be finished', async ({ page }) => {
  for (const lab of [restoreLab, mfaLab, warnLab, auditLab]) {
    await open(page, lab.id);
    const line = page.getByLabel(/Command line/);
    for (const goal of lab.goals) for (const [, c] of goal.hints[2].matchAll(/`([^`]+)`/g)) if (!lab.answers?.[goal.id]) { await line.fill(c!); await line.press('Enter'); }
    for (const [id, a] of Object.entries(lab.answers ?? {})) {
      const answer = [...lab.goals.find((g) => g.id === id)!.hints[2].matchAll(/`([^`]+)`/g)].map((m) => m[1]!).find((t) => a.accept.test(t))!;
      const box = page.getByLabel(a.label.replaceAll('`', ''));
      await box.fill(answer); await box.press('Enter');
    }
    await done(page);
  }
});

test('crypto bench: lock, damage, repeat, and open a note', async ({ page }) => {
  await open(page, 'the-locked-note');
  await page.getByRole('button', { name: 'Lock it', exact: true }).click();
  await page.getByRole('button', { name: 'Carry it to the lock' }).click();
  const go = page.getByRole('button', { name: 'Open it', exact: true });
  await go.click();
  await expect(page.getByText('It says: Meet at gate 3, 06:00')).toBeVisible();
  const box = page.getByLabel('Locked text', { exact: true });
  const before = await box.inputValue();
  await box.fill((before[0] === 'a' ? 'b' : 'a') + before.slice(1));
  await go.click();
  await expect(page.getByText(/^Refused\./)).toBeVisible();
  await box.fill('no');
  await go.click();
  await expect(page.getByText(/This text is damaged/)).toBeVisible();
  await page.getByRole('button', { name: 'Lock it', exact: true }).click();
  await expect(page.getByRole('list', { name: /Locked messages/ }).getByRole('listitem')).toHaveCount(2);
  await page.getByRole('button', { name: 'Lock it the old way' }).click();
  await expect(page.getByText('seen twice')).toHaveCount(2);
  await page.getByRole('button', { name: 'Put it into the fields above' }).click();
  await go.click();
  await expect(page.getByText(/locker 27/)).toBeVisible();
  await page.getByLabel(sealLab.engine === 'bench' && sealLab.bench === 'seal' ? sealLab.note.label : '').fill('27');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  await done(page);
});

test('crypto bench: the right key for each task, and the wrong ones explain themselves', async ({ page }) => {
  await open(page, 'four-keys-on-the-table');
  const lock = page.getByRole('group', { name: 'Lock it with' });
  await lock.getByRole('button', { name: 'Your own private key' }).click({ timeout: 20_000 });
  await expect(page.getByText(/A private key does not lock secrets/)).toBeVisible();
  await lock.getByRole('button', { name: 'Tomasz’s public key' }).click();
  await expect(page.getByText(/Locked, but for the wrong person/)).toBeVisible();
  await lock.getByRole('button', { name: 'Priya’s public key' }).click();
  await expect(page.getByText(/Not even you can open it again/)).toBeVisible();
  const key = page.getByRole('group', { name: 'Open it with' });
  await key.getByRole('button', { name: 'Your own public key' }).click();
  await expect(page.getByText(/It stays closed/)).toBeVisible();
  await key.getByRole('button', { name: 'Your own private key' }).click();
  await expect(page.getByText('It says: Your locker is number 12. Priya')).toBeVisible();
  const mine = page.getByRole('button', { name: 'This one is from Tomasz' });
  await expect(mine.first()).toBeDisabled();
  for (const id of ['A', 'B', 'C']) await page.getByRole('group', { name: `Check note ${id} with` }).getByRole('button', { name: 'Tomasz’s public key' }).click();
  await expect(page.getByText('The signature does not fit.', { exact: true })).toHaveCount(2);
  await mine.nth(2).click();
  await expect(page.getByText(/Tomasz did sign note C/)).toBeVisible();
  await mine.nth(1).click();
  await page.getByRole('button', { name: 'Use this key' }).first().click();
  await expect(page.getByText(/Compare again, group by group/)).toBeVisible();
  await page.getByRole('button', { name: 'Use this key' }).last().click();
  expect(keysLab.goals).toHaveLength(4);
  await done(page);
});

test('crypto bench: read two messages that share a nonce, from line to line', async ({ page }) => {
  await open(page, 'one-nonce-two-letters');
  await page.getByRole('checkbox', { name: 'Message A' }).check();
  await page.getByRole('checkbox', { name: 'Message D' }).check();
  await page.getByRole('button', { name: 'These two belong together' }).click();
  await expect(page.getByText(/Two of them are the same/)).toBeVisible();
  // A third choice pushes out the first one.
  await page.getByRole('checkbox', { name: 'Message C' }).check();
  await page.getByRole('button', { name: 'These two belong together' }).click();
  const [c, d] = [page.getByLabel('Message C, 06:41'), page.getByLabel('Message D, 07:16')];
  await c.fill('status ');
  await expect(d).toHaveValue('SAFE CO');
  await d.press('End');
  await d.pressSequentially('DE ');
  await expect(c).toHaveValue('STATUS ALL');
  await c.press('End');
  await c.pressSequentially(' GATES CLOSED BECAUSE OF STORM');
  await expect(d).toHaveValue('SAFE CODE OFFICE 2 IS 49-17-82 TELL NOBO');
  await page.getByLabel(/code of the safe/).fill('49-17-82');
  await page.getByRole('button', { name: 'Check', exact: true }).click();
  const fixes = streamLab.engine === 'bench' && streamLab.bench === 'stream' ? streamLab.fix.options : [];
  await page.getByRole('button', { name: fixes.find((o) => !o.correct)!.label }).click();
  await page.getByRole('button', { name: fixes.find((o) => o.correct)!.label }).click();
  await done(page);
});

test('packet viewer: three greetings, and what each of them gives away', async ({ page }) => {
  await open(page, 'three-hellos');
  const filter = page.getByLabel(/filter/i).first();
  await filter.fill('tls.handshake.type == 1');
  await filter.press('Enter');
  await filter.fill('tls.handshake.type == 2');
  await filter.press('Enter');
  await page.getByRole('button', { name: /^Open packet 12/ }).click();
  await page.getByRole('button', { name: 'Use packet 12' }).first().click();
  for (const [label, text] of [[/backup entrance/, 'vpn-backup.baltic-ports.example'], [/record now, open later/, 'portal.lanternfish.example'], [/How many bytes/, '1,216 bytes']] as const) { await page.getByLabel(label).fill(text); await page.getByLabel(label).press('Enter'); }
  await done(page);
});
