import { execFileSync } from 'node:child_process';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import initSqlJs from 'sql.js';
import { describe, expect, it } from 'vitest';
import type { Lab, Message } from '@content/labs/types.ts';
import { decoders } from '@/lib/engines/encode.ts';
import { runKql, sameResult } from '@/lib/engines/kql/run.ts';
import { filterEvents } from '@/lib/engines/events.ts';
import { compileFilter } from '@/lib/engines/packets.ts';
import { lookup } from '@/lib/engines/shell/fs.ts';
import { runLine } from '@/lib/engines/shell/run.ts';
import { runPs } from '@/lib/engines/powershell/run.ts';
import { goalsMet, runScript } from '@/lib/engines/shell/script-lab.ts';
import { safeQuery, seedSql, unsafeQuery } from '@/lib/engines/sql-login.ts';
import { inboxGoals } from '@/lib/engines/inbox.ts';
import { deadline, deadlines, sortFlaws } from '@/lib/engines/patch.ts';
import { ecb, lockFor, open, otherSide, person, proves, repeated, seal, signWith, unlockWith } from '@/lib/engines/bench.ts';

const files = readdirSync(new URL('../../content/labs/', import.meta.url)).filter((f) => f.endsWith('.ts') && f !== 'types.ts');
const labs = await Promise.all(files.map(async (f) => ((await import(`../../content/labs/${f.slice(0, -3)}.ts`)) as { default: Lab }).default));

/** Every lab must be solvable by a learner who follows its last hints. */
describe.each(labs.map((l) => [l.id, l] as const))('%s', (_, lab) => {
  it('explains itself', () => {
    expect(lab.debrief.length).toBeGreaterThan(80);
    expect(lab.goals.length).toBeGreaterThan(0);
    expect(lab.minutes).toBeGreaterThan(0);
  });
  if (lab.engine === 'sort') {
    it('has one right place for every item, and a fair pass mark', () => {
      if (lab.mode === 'groups') {
        for (const item of lab.items) expect(lab.groups!.map((g) => g.id)).toContain(item.answer);
        for (const g of lab.groups!) expect(lab.items.some((i) => i.answer === g.id), `nothing belongs to ${g.label}`).toBe(true);
        expect(lab.goals).toHaveLength(2);
      } else expect(lab.goals).toHaveLength(1);
      expect(lab.passMark).toBeLessThanOrEqual(lab.items.length);
      expect(lab.passMark / lab.items.length).toBeGreaterThan(0.7);
    });
  }
  if (lab.engine === 'checklist') it('has steps for every goal', () => expect(lab.items.map((i) => i.goal)).toEqual(lab.goals.map((g) => g.id)));
  if (lab.engine === 'alert') {
    it('can be finished, and its example note passes its own checks', () => {
      expect(lab.goals).toHaveLength(5);
      expect(lab.evidence.filter((e) => e.matters).length).toBeGreaterThanOrEqual(lab.needed);
      expect(lab.verdicts.filter((v) => v.correct)).toHaveLength(1);
      expect(lab.actions.filter((v) => v.correct)).toHaveLength(1);
      for (const c of lab.note.checks) { expect(c.test.test(lab.note.example), c.label).toBe(true); expect(c.test.test('asdf jkl'), c.label).toBe(false); }
    });
  }
  if (lab.engine === 'bench' && lab.bench === 'seal') {
    it('has a note that opens with its key, and refuses everything else', async () => {
      expect(lab.goals).toHaveLength(5);
      const { key, box, accept } = lab.note;
      const r = await open(key, box);
      expect(r.ok && accept.test(/(\d+)\.?$/.exec(r.message)![1]!)).toBe(true);
      const other = (x: string) => (x[0] === 'a' ? 'b' : 'a') + x.slice(1);
      for (const b of [{ ...box, box: other(box.box) }, { ...box, tag: other(box.tag) }, { ...box, nonce: other(box.nonce) }]) expect(await open(key, b)).toEqual({ ok: false, why: 'refused' });
      expect(await open(other(key), box)).toEqual({ ok: false, why: 'refused' });
      expect(await open('12', box)).toEqual({ ok: false, why: 'key' });
      expect(await open(key, { ...box, box: 'zz' })).toEqual({ ok: false, why: 'box' });
      expect(await open(key, await seal(key, box.nonce, 'Grüße, 你好'))).toEqual({ ok: true, message: 'Grüße, 你好' });
    });
    it('shows equal blocks in the old way, and only there', async () => {
      const blocks = await ecb(lab.note.key, lab.repeats);
      expect(blocks[0]).toBe(blocks[1]);
      expect(new Set(repeated(blocks)).size).toBe(1);
      expect(repeated(await ecb(lab.note.key, 'no two blocks of this are the same text'))).toEqual([]);
    });
  }
  if (lab.engine === 'bench' && lab.bench === 'keys') {
    it('works with real keys: one reader, and one honest note', async () => {
      expect(lab.goals).toHaveLength(4);
      const [priya, tomasz, stranger] = await Promise.all([person(), person(), person()]);
      const box = await lockFor(priya.lock.publicKey, lab.send);
      expect(await unlockWith(priya.lock.privateKey, box)).toBe(lab.send);
      expect(await unlockWith(tomasz.lock.privateKey, box)).toBeNull();
      const honest = await Promise.all(lab.notes.map(async (n) => proves(tomasz.sign.publicKey, n.text, await signWith((n.signed === 'tomasz' ? tomasz : stranger).sign.privateKey, n.original ?? n.text))));
      expect(honest).toEqual(lab.notes.map((n) => n.signed === 'tomasz' && !n.original));
      expect(honest.filter(Boolean)).toHaveLength(1);
      expect(priya.print).toMatch(/^([0-9A-F]{4} ){4}[0-9A-F]{4}$/);
      expect(priya.print).not.toBe(stranger.print);
    });
  }
  if (lab.engine === 'bench' && lab.bench === 'stream') {
    it('has exactly one pair with the same nonce, and that pair gives the answer away', () => {
      expect(lab.goals).toHaveLength(4);
      const same = lab.letters.filter((l) => lab.letters.some((x) => x !== l && x.nonce === l.nonce)).map((l) => l.id);
      expect(same).toEqual(lab.pair);
      const [a, b] = lab.pair.map((id) => lab.letters.find((l) => l.id === id)!.box);
      const text = /`(STATUS [^`]+)`/.exec(lab.goals[2]!.hints[2])![1]!;
      const other = otherSide(a!, b!, text);
      expect(other).toMatch(/^[A-Z0-9 -]+$/);
      expect(lab.ask.accept.test(/[\d-]{8}/.exec(other)![0])).toBe(true);
      expect(otherSide(b!, a!, other)).toBe(text.slice(0, other.length));
      expect(otherSide(a!, b!, lab.start)).toBe('SAFE CO');
      expect(lab.fix.options.filter((o) => o.correct)).toHaveLength(1);
    });
  }
  if (lab.engine === 'inbox') {
    const judge = (verdict: (m: Message) => string, marked: (c: Message['clues'][number]) => boolean) => inboxGoals(lab, Object.fromEntries(lab.messages.map((m) => [m.id, { verdict: verdict(m), marked: m.clues.filter(marked).map((c) => c.id) }])));
    it('is solved by the right decisions and the real signs, and by nothing less', () => {
      const goals = lab.goals.map((g) => g.id);
      expect(goals).toHaveLength(4);
      expect(judge((m) => m.verdict, (c) => c.sign)).toEqual(goals);
      expect(judge((m) => m.verdict, (c) => Boolean(c.key))).toEqual(goals);
      // Marking everything finds every sign, and accuses the harmless ones. Calling everything an attack is not enough either.
      expect(judge(() => lab.verdicts[0]!.id, () => true)).toEqual([goals[0], goals[2]]);
      expect(judge((m) => m.verdict, () => false)).toEqual([goals[0], goals[1], goals[3]]);
      expect(inboxGoals(lab, {})).toEqual([]);
    });
    it('explains every decision, and keeps real and harmless messages apart', () => {
      for (const v of lab.verdicts) expect(lab.messages.some((m) => m.verdict === v.id), v.label).toBe(true);
      const harmless = lab.verdicts.at(-1)!.id;
      for (const m of lab.messages) { expect(m.clues.some((c) => c.key), m.id).toBe(m.verdict !== harmless); if (m.verdict === harmless) expect(m.clues.some((c) => c.sign), m.id).toBe(false); for (const c of m.clues) { expect(c.why.length, `${m.id}.${c.id}`).toBeGreaterThan(20); if (c.key) expect(c.sign).toBe(true); } }
    });
  }
  if (lab.engine === 'patch') {
    it('uses every deadline, and its last hints list the right plan', () => {
      for (const d of deadlines) expect(lab.flaws.some((f) => deadline(f) === d.id), d.label).toBe(true);
      const plan = deadlines.map((d) => `${d.label}: ${lab.flaws.filter((f) => deadline(f) === d.id).map((f) => f.id).join(', ')}`);
      expect(lab.goals[2]!.hints[2]).toBe(`${plan.join('. ')}.`);
      for (const f of lab.flaws.filter((x) => deadline(x) === 'now')) expect(lab.goals[1]!.hints[2]).toContain(f.id);
    });
    it('punishes sorting by score alone', () => {
      const first = sortFlaws(lab.flaws, 'cvss').slice(0, lab.flaws.filter((f) => deadline(f) === 'now').length);
      expect(first.every((f) => deadline(f) === 'now')).toBe(false);
    });
    it('has one right answer, and a memo that passes its own checks', () => {
      expect(lab.question.options.filter((o) => o.correct)).toHaveLength(1);
      for (const c of lab.memo.checks) { expect(c.test.test(lab.memo.example), c.label).toBe(true); expect(c.test.test('We will fix everything soon.'), c.label).toBe(false); }
    });
  }
  if (lab.engine === 'encoder') {
    it('decodes to its answer', () => {
      expect(lab.puzzles.map((p) => p.goal)).toEqual(lab.goals.map((g) => g.id));
      for (const p of lab.puzzles) expect(p.layers.reduce((text, l) => decoders[l](text), p.given)).toBe(p.answer);
    });
  }
  if (lab.engine === 'subnet') it('has a round for every goal', () => expect(lab.rounds.map((r) => r.goal)).toEqual(lab.goals.map((g) => g.id)));
  if (lab.engine === 'terminal') {
    it('is solved by typing the command in each last hint', () => {
      const world = lab.world();
      const met = new Set<string>();
      for (const goal of lab.goals) {
        for (const [, line] of goal.hints[2].matchAll(/`([^`]+)`/g)) {
          const run = runLine(line!, world);
          for (const [id, check] of Object.entries(lab.checks)) if (check(run)) met.add(id);
        }
        if (lab.answers?.[goal.id]) met.add(goal.id);
        expect(met.has(goal.id), `goal "${goal.id}" was not met by: ${goal.hints[2]}`).toBe(true);
      }
    });
    it('starts with no goal already met', () => {
      const world = lab.world();
      const first = runLine('true', world);
      for (const [id, check] of Object.entries(lab.checks)) expect(check(first), id).toBe(false);
    });
  }
  if (lab.engine === 'powershell') {
    it('is solved by typing the command in each last hint, and each goal waits for its own commands', () => {
      const world = lab.world();
      const met = new Set<string>();
      for (const goal of lab.goals) {
        expect(met.has(goal.id), `goal "${goal.id}" was already met by an earlier one`).toBe(false);
        for (const [, line] of goal.hints[2].matchAll(/`([^`]+)`/g)) {
          if (lab.answers?.[goal.id]?.accept.test(line!)) { met.add(goal.id); continue; }
          const run = runPs(line!, world);
          expect(run.ok, `${line}\n${run.out}`).toBe(true);
          for (const [id, check] of Object.entries(lab.checks)) if (check(run)) met.add(id);
        }
        expect(met.has(goal.id), `goal "${goal.id}" was not met by: ${goal.hints[2]}`).toBe(true);
      }
      expect([...Object.keys(lab.checks), ...Object.keys(lab.answers ?? {})].sort()).toEqual(lab.goals.map((g) => g.id).sort());
    });
    it('starts with no goal already met', () => {
      const world = lab.world();
      for (const line of ['', 'hostname', 'Get-Process', 'Get-ChildItem']) for (const [id, check] of Object.entries(lab.checks)) expect(check(runPs(line, world)), `${id} after ${line}`).toBe(false);
    });
  }
  if (lab.engine === 'events') {
    it('asks about events that exist, and its last hints give the way', () => {
      const events = lab.events();
      expect(lab.tasks.map((t) => t.goal)).toEqual(lab.goals.map((g) => g.id));
      for (const t of lab.tasks) {
        const hint = lab.goals.find((g) => g.id === t.goal)!.hints[2];
        const quoted = [...hint.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
        if (t.kind === 'select') { expect(t.accept.length, t.goal).toBeGreaterThan(0); expect([...hint.matchAll(/\b\d{6,}\b/g)].some((m) => t.accept.includes(Number(m[0]))), `last hint of "${t.goal}" should name one of ${t.accept}`).toBe(true); }
        if (t.kind === 'answer') expect(quoted.some((q) => t.accept.test(q)), `last hint of "${t.goal}" should contain the answer`).toBe(true);
        if (t.kind === 'filter') { const q = { log: '', ids: quoted[0]!, text: quoted[1] ?? '', audit: '' as const }; expect(filterEvents(events, q).map((e) => e.no)).toEqual(t.shows); expect(t.shows.length).toBeGreaterThan(0); }
      }
    });
  }
  if (lab.engine === 'script') {
    it('has a solution that meets every goal, a start that meets none, and both are valid Bash', () => {
      expect(goalsMet(lab, lab.solution).sort()).toEqual(lab.goals.map((g) => g.id).sort());
      expect(goalsMet(lab, lab.starter)).toEqual([]);
      for (const text of [lab.solution, lab.starter]) expect(execFileSync('bash', ['-n'], { input: text, encoding: 'utf8' })).toBe('');
    });
    it('gives the same output in the real Bash', () => {
      const w = lab.world();
      const log = lookup({ ...w, user: 'root' }, '/var/log/auth.log');
      const path = join(mkdtempSync(join(tmpdir(), 'wf-')), 'auth.log');
      writeFileSync(path, 'node' in log && log.node.type === 'file' ? log.node.content : '');
      const real = execFileSync('bash', ['-c', lab.solution, 'check', path], { encoding: 'utf8' }).replace(path, '/var/log/auth.log').trimEnd();
      expect(runScript(lab, lab.solution).out).toBe(real);
    });
  }
  if (lab.engine === 'packets') {
    it('asks about packets that exist', () => {
      const packets = lab.packets();
      expect(packets.map((p) => p.no)).toEqual(packets.map((_, i) => i + 1));
      expect(lab.tasks.map((t) => t.goal).sort()).toEqual(lab.goals.map((g) => g.id).sort());
      for (const t of lab.tasks) {
        if (t.kind === 'select') {
          for (const n of t.accept) expect(packets[n - 1], `packet ${n}`).toBeDefined();
          const named = [...lab.goals.find((g) => g.id === t.goal)!.hints[2].matchAll(/\b\d+\b/g)].map((m) => Number(m[0]));
          expect(named.some((n) => t.accept.includes(n)), `last hint of "${t.goal}" should name a right packet`).toBe(true);
        }
        if (t.kind === 'filter') {
          const filter = /`([^`]+)`/.exec(lab.goals.find((g) => g.id === t.goal)!.hints[2])![1]!;
          expect(packets.filter(compileFilter(filter)).map((p) => p.no)).toEqual(t.shows);
          expect(t.shows.length).toBeGreaterThan(0);
        }
        if (t.kind === 'answer') {
          const said = lab.goals.find((g) => g.id === t.goal)!.hints[2];
          const quoted = [...said.matchAll(/`([^`]+)`/g)].map((m) => m[1]!);
          expect(quoted.some((q) => t.accept.test(q)), `last hint of "${t.goal}" should contain the answer`).toBe(true);
        }
      }
    });
  }
  if (lab.engine === 'siem') {
    it('has solutions that run, find something, and differ from the starting query', () => {
      const data = lab.tables();
      expect(lab.tasks.map((t) => t.goal)).toEqual(lab.goals.map((g) => g.id));
      for (const t of lab.tasks) {
        const solved = runKql(t.solution, data);
        expect(solved.rows.length, t.goal).toBeGreaterThan(0);
        let start = null;
        try { start = runKql(t.starter, data); } catch { /* A half-written start is fine. */ }
        if (start) expect(sameResult(start, solved, t.ordered), `${t.goal} is already solved`).toBe(false);
      }
    });
  }
});

describe('the SQL sandbox, with a real database', async () => {
  const SQL = await initSqlJs();
  const fresh = () => { const db = new SQL.Database(); db.run(seedSql); return db; };
  const trick = "admin' -- ";
  it('refuses a wrong password and breaks on a single quote', () => {
    expect(fresh().exec(unsafeQuery('admin', 'guess'))).toEqual([]);
    expect(() => fresh().exec(unsafeQuery("'", 'x'))).toThrow();
  });
  it('lets the trick in, and the repair keeps it out', () => {
    expect(fresh().exec(unsafeQuery(trick, 'anything'))[0]?.values).toEqual([['admin', 'administrator']]);
    const safe = fresh().prepare(safeQuery);
    safe.bind([trick, 'anything']);
    expect(safe.step()).toBe(false);
    const honest = fresh().prepare(safeQuery);
    honest.bind(['s.ito', 'wQ4-something-else']);
    expect(honest.step()).toBe(true);
  });
});

it('the house rule agrees with the published examples of BOD 26-04', () => {
  const yes = (...keys: string[]) => ({ exploited: keys.includes('exploited'), exposed: keys.includes('exposed'), automatable: keys.includes('automatable'), total: keys.includes('total') });
  // Known exploited and full control: three days, whatever the other two answers are.
  for (const more of [[], ['exposed'], ['automatable'], ['exposed', 'automatable']]) expect(deadline(yes('exploited', 'total', ...more))).toBe('now');
  expect(deadline(yes('exposed', 'automatable', 'total'))).toBe('now');
  expect(deadline(yes('exploited'))).toBe('soon');
  expect(deadline(yes('automatable'))).toBe('month');
  expect(deadline(yes())).toBe('later');
});
