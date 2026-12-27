import { describe, expect, it } from 'vitest';
import { lanternfishDomain } from '@content/datasets/directory.ts';
import { adminDesk, windowsPc } from '@content/datasets/windows-pc.ts';
import { controllerEvents, laptopEvents } from '@content/datasets/windows-events.ts';
import { EventFilterError, filterEvents, idTest, message } from '@/lib/engines/events.ts';
import { commands, runPs } from '@/lib/engines/powershell/run.ts';

const pc = () => windowsPc({ ad: lanternfishDomain(), events: laptopEvents });
/** Runs lines on one fresh computer and gives the text of the last one. */
const say = (...lines: string[]) => { const w = pc(); let out = ''; for (const l of lines) out = runPs(l, w).out.trim(); return out; };

/**
 * What the language does, taken from Microsoft's "about_" help pages.
 * Each pair is a line and the text that Windows PowerShell 5.1 shows for it.
 */
const language: [string, string][] = [
  ['1 + 2 * 3', '7'], ['10 / 4', '2.5'], ['7 % 3', '1'], ['2kb', '2048'], ["'a' + 1", 'a1'], ['1..4', '1\n2\n3\n4'], ['(1..4).Count', '4'], ['-5 + 2', '-3'], ["'ab' * 3", 'ababab'],
  ["'Abc' -eq 'aBC'", 'True'], ["'Abc' -ceq 'aBC'", 'False'], ["'server01' -like 'server*'", 'True'], ["'server01' -match '\\d+'; $Matches[0]", 'True\n01'], ['5 -gt 3 -and 2 -gt 3', 'False'], ['-not $true', 'False'], ['!$false', 'True'],
  ['1,2,3,4 -gt 2', '3\n4'], ['1,2,3 -contains 2', 'True'], ["'b' -in 'a','b'", 'True'], ["'a-b-c' -split '-'", 'a\nb\nc'], ["'a','b' -join '+'", 'a+b'], ["'cat' -replace 'c', 'b'", 'bat'], ["'2027-01-26' -replace '(\\d+)-(\\d+)-(\\d+)', '$3.$2.$1'", '26.01.2027'],
  ['$x = 5; "x is $x"', 'x is 5'], ["$x = 5; 'x is $x'", 'x is $x'], ['$p = Get-Process lsass; "Id $($p.Id)"', 'Id 804'], ['"tab`tend"', 'tab\tend'], ['"say ""hi"""', 'say "hi"'], ["'it''s'", "it's"], ['"cost: `$5"', 'cost: $5'],
  ['$a = @(); $a += 1; $a += 2; $a.Count', '2'], ['$a = 1,2,3; $a[0]; $a[-1]', '1\n3'], ['@(5).Count', '1'], ['$null -eq $nothing', 'True'], ['$h = @{ a = 1; b = 2 }; $h.b; $h["a"]; $h.Count', '2\n1\n2'],
  ['if (2 -gt 1) { "yes" } else { "no" }', 'yes'], ['if (0) { "yes" } elseif ("") { "maybe" } else { "no" }', 'no'], ['foreach ($n in 1..3) { if ($n -eq 2) { continue }; $n }', '1\n3'], ['$i = 0; while ($true) { $i += 1; if ($i -eq 4) { break } }; $i', '4'],
  ['1..5 | Where-Object { $_ % 2 }', '1\n3\n5'], ['1..3 | ForEach-Object { $_ * $_ }', '1\n4\n9'], ["'b','a','C' | Sort-Object", 'a\nb\nC'], ['3,1,2 | Sort-Object -Descending | Select-Object -First 1', '3'], ['1,1,2 | Select-Object -Unique', '1\n2'], ['(1..10 | Measure-Object -Sum).Sum', '55'],
  ['1..20 | Group-Object { $_ % 2 } | ForEach-Object { "$($_.Count) $($_.Name)" }', '10 0\n10 1'], ['10,9,10 | Group-Object | Select-Object -ExpandProperty Name', '9\n10'],
  ['function Twice($n) { $n * 2 }; Twice 21', '42'], ['function Hi { param($Name = "you", [switch]$Loud) if ($Loud) { "HI $Name".ToUpper() } else { "hi $Name" } }; Hi; Hi -Name Noor -Loud', 'hi you\nHI NOOR'], ['& { "in a block" }', 'in a block'],
  ["'{0:N1} MB, {1:D3}, {2,5}|' -f 1234.56, 7, 'ab'", '1,234.6 MB, 007,    ab|'], ["[int]'42' + 1", '43'], ['[int]2.5; [int]3.5', '2\n4'], ['[math]::Round(3.14159, 2)', '3.14'], ["'lf-ws-019'.Split('-')[2]", '019'], ["('abc').Length", '3'], ["'abc'.Substring(1)", 'bc'],
  ["([datetime]'2027-01-26 10:42:07').ToString('HH:mm')", '10:42'], ["(([datetime]'2027-01-26') - ([datetime]'2027-01-20')).Days", '6'], ["([datetime]'2027-01-26').DayOfWeek", 'Tuesday'], ['$null.Count', '0'], ["[bool]'False'", 'True'],
  ["[Text.Encoding]::Unicode.GetString([Convert]::FromBase64String('dwBoAG8AYQBtAGkA'))", 'whoami'], ["$o = [pscustomobject]@{ Name = 'a'; Size = 3 }; $o.Size", '3'], ["Get-Process | Out-Null; 'done'", 'done'],
  ["'one' > a.txt; 'two' >> a.txt; Get-Content a.txt", 'one\ntwo'], ['Get-Content missing.txt 2>$null; "next"', 'next'], ['@"\nline $(1+1)\n"@', 'line 2'], ["'x' # a comment", 'x'], ['"a`\nb"', 'ab'.replace('ab', 'a\nb')],
];

describe('the language', () => {
  it.each(language)('%s', (line, out) => expect(say(line)).toBe(out));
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
