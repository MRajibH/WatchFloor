import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { courseIndex } from '@/lib/content/index.ts';
import { readPost, skills } from '@/lib/toolkit/job-post.ts';
import { isoDay, makeCalendar, makePlan } from '@/lib/toolkit/plan.ts';
import { makeZip } from '@/lib/toolkit/zip.ts';

it('writes a zip file that another program can open', () => {
  const files = [{ name: 'README.md', text: '# Portfolio\n' }, { name: 'pieces/02-packets.md', text: 'কলম é → ok\n'.repeat(500) }];
  const path = join(mkdtempSync(join(tmpdir(), 'wf-')), 'p.zip');
  writeFileSync(path, makeZip(files, new Date(2027, 0, 14, 9, 12, 40)));
  const read = JSON.parse(execFileSync('python3', ['-I', '-c', 'import sys,json,zipfile\nz=zipfile.ZipFile(sys.argv[1])\nassert z.testzip() is None\nprint(json.dumps([[i.filename,z.read(i).decode(),list(i.date_time)] for i in z.infolist()]))', path], { encoding: 'utf8' })) as [string, string, number[]][];
  expect(read.map(([name, text]) => ({ name, text }))).toEqual(files);
  expect(read[0]![2]).toEqual([2027, 1, 14, 9, 12, 40]);
});

describe('study plan', () => {
  it('matches the plan the course promises: ten hours a week from 4 January 2027', () => {
    const plan = makePlan('2027-01-04', 10);
    expect(plan).toMatchObject({ weeks: 40, totalHours: 400 });
    expect(isoDay(plan.finish)).toBe('2027-10-10');
    expect(isoDay(plan.applyFrom).slice(0, 7)).toBe('2027-07');
    expect(isoDay(plan.exam).slice(0, 7)).toBe('2027-09');
  });
  it.each([1, 5, 12, 40, 60])('has no gaps at %i hours a week', (hours) => {
    const { stages } = makePlan('2027-03-01', hours);
    stages.slice(1).forEach((s, i) => expect(s.start.getTime() - stages[i]!.end.getTime()).toBe(86_400_000));
  });
  it('makes a calendar with one event for each step', () => {
    const text = makeCalendar(makePlan('2027-01-04', 10), new Date('2026-12-26T12:00:00Z'));
    expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(10);
    expect(text).toContain('DTSTART;VALUE=DATE:20270104');
    expect(text.split('\r\n').every((l) => new TextEncoder().encode(l).length <= 75), 'lines must stay short').toBe(true);
  });
});

describe('job post reader', () => {
  const post = `Junior SOC Analyst
You will monitor alerts in our SIEM (Splunk) and write clear incident notes.
Requirements:
- Good understanding of TCP/IP and DNS
- 1-2 years of experience, or a strong home lab
- Bachelor's degree or equivalent experience
Nice to have:
- Python
- AWS or Azure
- Security+ certification`;
  it('separates what is needed from what helps', () => {
    const { found, years, degree } = readPost(post);
    const level = Object.fromEntries(found.map((f) => [f.id, f.level]));
    expect(level).toMatchObject({ siem: 'must', triage: 'must', network: 'must', python: 'plus', cloud: 'plus', cert: 'plus' });
    expect(level.pentest).toBeUndefined();
    expect(years).toBe(1);
    expect(degree).toBe('plus');
  });
  it('finds nothing in a text about something else', () => expect(readPost('We bake bread and sell it on the market every Saturday.').found).toEqual([]));
  it('only points at modules that exist', () => { for (const k of skills) for (const m of k.modules) expect(courseIndex.some((x) => x.id === m), `${k.id} ${m}`).toBe(true); });
});
