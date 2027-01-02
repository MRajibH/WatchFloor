import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { lanternfishDomain } from '@content/datasets/directory.ts';
import { adminDesk, windowsPc } from '@content/datasets/windows-pc.ts';
import { controllerEvents, laptopEvents } from '@content/datasets/windows-events.ts';
import { EventFilterError, filterEvents, idTest, message } from '@/lib/engines/events.ts';
import { render } from '@/lib/engines/powershell/format.ts';
import { commands, runPs } from '@/lib/engines/powershell/run.ts';
import { file, folder } from '@/lib/engines/powershell/tree.ts';
import type { Item } from '@/lib/engines/powershell/types.ts';
import answers from './powershell-answers.json' with { type: 'json' };
import files from './powershell-files.json' with { type: 'json' };

const pc = () => windowsPc({ ad: lanternfishDomain(), events: laptopEvents });
/** Runs lines on one fresh computer and gives the text of the last one. */
const say = (...lines: string[]) => { const w = pc(); let out = ''; for (const l of lines) out = runPs(l, w).out.trim(); return out; };

/**
 * 549 lines and what the real PowerShell 7.6 answered (scripts/record-powershell.ts).
 * The practice computer plays Windows PowerShell 5.1, so a few answers are different on purpose.
 */
const onPurpose: Record<string, string> = {
  "'a,b;c'.Split(',;')": 'a\nb\nc', // 5.1 splits at every one of these characters
  "'a'..'e'": '', // letters came with version 6
  '[pscustomobject]@{ A = 1.5; B = -3; C = 1234567 }': '  A  B       C\n  -  -       -\n1.5 -3 1234567', // fixed decimals in tables came with version 7.3
  'Get-ChildItem -Recurse -File | Measure-Object Length -Sum | Select-Object Count, Sum': 'Count Sum\n----- ---\n    3 152',
  "Invoke-Expression '1 + 1'": '', // switched off in the labs
};
const tidy = (t: string) => t.replace(/\r/g, '').replace(/^StandardDeviation +:.*\n/m, '').replace(/^(\w+) +:(.*)$/gm, '$1 :$2').replace(/\u202f/g, ' ').replace(/..\u2026$/gm, '...').replaceAll('\u2026', '...').split('\n').map((l) => l.trimEnd()).join('\n').replace(/^\n+|\n+$/g, '');
const inFolder = () => {
  const home: Item = folder({});
  for (const [path, content] of Object.entries(files)) { const [dir, name] = path.includes('/') ? path.split('/') as [string, string] : ['', path]; if (dir) home.children![dir] ??= Object.assign(folder({}), { name: dir }); (dir ? home.children![dir]! : home).children![name] = Object.assign(file(content), { name }); }
  const w = windowsPc();
  w.drives.C!.children!.Users!.children!['n.haddad'] = Object.assign(home, { name: 'n.haddad' });
  return w;
};

describe('answers like the real PowerShell', () => {
  it('has an answer for every line in the list', () => expect(answers.answers.map((a) => a.line)).toEqual(readFileSync(new URL('./powershell-snippets.txt', import.meta.url), 'utf8').split('\n').filter((l) => l && !l.startsWith('# ')).map((l) => l.replaceAll('\u00b6', '\n'))));
  it.each(answers.answers.map((a) => [a.line, a] as const))('%s', (line, real) => {
    const run = runPs(line, inFolder());
    const mine = tidy(render(run.values).replaceAll('C:\\Users\\n.haddad', '~').replaceAll('~\\', '~/'));
    expect(mine).toBe(onPurpose[line] ?? tidy(real.out));
    if (!(line in onPurpose)) expect(run.ok, run.out).toBe(real.errors.length === 0);
  });
  it('keeps variables and functions from line to line', () => expect(say('$who = "Noor"', 'function Greet($n) { "Hello $n" }', 'Greet $who')).toBe('Hello Noor'));
});

describe('objects and output', () => {
  it('shows a few properties as a table and many as a list', () => {
    expect(say('Get-Process lsass | Select-Object Name, Id')).toBe('Name   Id\n----   --\nlsass 804');
    expect(say('Get-Service Spooler | Format-List Name, Status')).toBe('Name   : Spooler\nStatus : Running');
  });
  it('warns by itself that formatted output is not an object any more', () => expect(say('Get-Process | Format-Table Name | Export-Csv t.csv -NoTypeInformation; (Get-Content t.csv)[0]')).toContain('ClassId2e4f51ef21dd47e99d3c952918aff9cd'));
  it('gives an empty property for a directory fact that nobody asked for', () => {
    expect(say('(Get-ADUser r.vance).LastLogonDate')).toBe('');
    expect(say('(Get-ADUser r.vance -Properties LastLogonDate).LastLogonDate.Year')).toBe('2024');
    expect(say('(Get-ADUser -Filter * | Where-Object LastLogonDate -lt (Get-Date).AddDays(-90)).Count')).toBe(say('(Get-ADUser -Filter *).Count'));
  });
  it('changes nothing with -WhatIf', () => { const w = pc(); expect(runPs('Stop-Process -Name spoolsv -WhatIf', w).out).toBe('What if: Performing the operation "Stop-Process" on target "spoolsv (2304)".'); expect(w.procs.some((p) => p.name === 'spoolsv')).toBe(true); });
  it('needs a restart before LSA protection counts', () => { const w = pc(); runPs('Set-ItemProperty HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa RunAsPPL 1', w); expect(w.settings.pending).toEqual(['lsa']); runPs('Restart-Computer', w); expect(w.settings.pending).toEqual([]); });
  it('sends rights down from folder to folder, and says when a right cannot be removed here', () => {
    const w = pc();
    runPs('New-Item C:\\Data -ItemType Directory; New-Item C:\\Data\\In -ItemType Directory; icacls C:\\Data /grant "Everyone:(OI)(CI)R"', w);
    expect(runPs('icacls C:\\Data\\In', w).out).toContain('Everyone:(I)(OI)(CI)(R)');
    expect(runPs('icacls C:\\Data\\In /remove:g Everyone', w).out).toContain('inherited from the folder above');
  });
  it('fails in PowerShell without quotation marks around (OI)(CI), as the lesson says', () => expect(runPs('icacls C:\\Users /grant HR-Payroll:(OI)(CI)M', pc()).ok).toBe(false));
  it('policies reach what lies below their link, and no further', () => {
    const w = adminDesk();
    expect(runPs("(Get-GPInheritance 'OU=Workstations,DC=corp,DC=lanternfish,DC=example').InheritedGpoLinks -contains 'Record PowerShell'", w).out.trim()).toBe('True');
    expect(runPs("(Get-GPInheritance 'OU=Servers,DC=corp,DC=lanternfish,DC=example').InheritedGpoLinks -contains 'Record PowerShell'", w).out.trim()).toBe('False');
  });
});

describe('stays under control', () => {
  it('stops a loop that never ends, and a function that calls itself', () => { expect(say('while ($true) { }')).toMatch(/never end/); expect(say('function f { f }; f')).toMatch(/call depth/); });
  it.each(['(', ')', '{', '}', '|', '| Get-Process', 'Get-Process |', '"abc', "'abc", '$', '@', '@{', '@{ a }', '@(', '[', '[int', '[nope]1', 'if', 'if (', 'if (1)', 'foreach', 'foreach ($x in', 'while', 'function', 'function f', '1 +', '-', '--', '.', '..', '&', ';;', '$x.', '$x.y()', '"a".Nope()', '1..99999999', "'a' * 9999999", '1/0', '$true = 1', 'Get-Process -', 'Get-Process -Id', 'Get-Process -Id abc', 'Get-Process -N x -N y', 'Where-Object', 'gci C:\\nope', 'cd nowhere', 'cd HKLM:\\', 'cat C:\\Windows', 'rm C:\\Windows', 'constructor', '$constructor', '$env:constructor', '__proto__', 'toString', '[math]::constructor()', "'x' -match '('", 'Get-WinEvent', 'Get-WinEvent -LogName Nope', 'icacls', 'icacls C:\\Users /grant', 'Get-ADUser', 'Get-ADUser nobody', "Get-ADUser -Filter 'x'", 'exit', 'return', 'break', 'Get-Help nope', 'Export-Csv', 'Get-Content', 'Set-Content', 'New-Item', 'Stop-Service nope', 'a b c > ', '@"', '`', '%', '?', 'iex "dir"', 'New-ADUser', 'Rename-Computer', 'klist purge', 'auditpol', 'whoami /nope'])('survives %s', (line) => { const w = pc(); expect(() => runPs(line, w)).not.toThrow(); expect(() => runPs('Get-Process', w)).not.toThrow(); });
  it('survives every command without any parameter', () => { for (const name of Object.keys(commands)) expect(() => runPs(name, pc()), name).not.toThrow(); });
  it('explains a wrong name', () => expect(say('Get-Proces')).toMatch(/is not recognized[\s\S]*Get-Process/));
  it('has an explanation for every command', () => { for (const [n, c] of Object.entries(commands)) { expect(c.help.length, n).toBeGreaterThan(8); if (c.example) { const w = pc(); expect(runPs(c.example, w).out, c.example).not.toMatch(/not recognized|cannot be found that matches parameter|positional parameter/); } } });
});

describe('event logs', () => {
  it('reads IDs, ranges, and exceptions', () => {
    expect([4720, 4725, 4736].map(idTest('4720-4735'))).toEqual([true, true, false]);
    expect([4624, 4625, 1].map(idTest('-4624'))).toEqual([false, true, true]);
    expect(() => idTest('abc')).toThrow(EventFilterError);
  });
  it('keeps the story in order, and tells the numbers that the lessons quote', () => {
    const [a, b] = [laptopEvents(), controllerEvents()];
    for (const list of [a, b]) for (let i = 1; i < list.length; i++) { expect(list[i]!.no).toBe(list[i - 1]!.no + 1); expect(list[i]!.time >= list[i - 1]!.time).toBe(true); }
    expect(a).toHaveLength(68);
    expect(a.find((e) => e.id === 1102)!.time).toBe('2027-01-26 10:49:40');
    const burst = filterEvents(b, { log: '', ids: '4769', text: 'n.haddad', audit: '' }).filter((e) => e.time > '2027-01-26 10:45');
    expect(burst).toHaveLength(5);
    expect(new Set(burst.map((e) => /Service Name:\s+(\S+)/.exec(message(e))![1])).size).toBe(5);
  });
});
