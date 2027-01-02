import { aliases } from './aliases.ts';
import { cell, columns, list, render, table, views } from './format.ts';
import type { Cmd } from './run.ts';
import { Block, Obj, PsError, Table, type Value, choice } from './types.ts';
import { at, callMethod, entriesOf, isDate, listOf, member, num, operate, order, span, text, toDate, truthy, wildcard } from './values.ts';

/** Commands that work with whatever comes down the pipe. */
const formatted = (t: string) => new Obj('Format', { ClassId2e4f51ef21dd47e99d3c952918aff9cd: '033ecb2bc07a4d43b5ef94ed5a35d280', pageHeaderEntry: null, pageFooterEntry: null, autosizeInfo: null, shapeInfo: 'Microsoft.PowerShell.Commands.Internal.Format.TableHeaderInfo', groupingEntry: null }, undefined, `\n${t}\n`);
const kinds = (v: Value): string => (typeof v === 'string' ? 'string' : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'double') : typeof v === 'boolean' ? 'bool' : isDate(v) ? 'datetime' : Array.isArray(v) ? 'Object[]' : v === null ? 'Object' : v instanceof Obj ? v.type.split('.').at(-1)! : 'Object');
const long = (v: Value): string => (typeof v === 'string' ? 'System.String' : typeof v === 'number' ? 'System.Int32' : typeof v === 'boolean' ? 'System.Boolean' : isDate(v) ? 'System.DateTime' : v instanceof Table ? 'System.Collections.Hashtable' : v instanceof Obj ? (v.type === 'PSCustomObject' ? 'System.Management.Automation.PSCustomObject' : v.type.replace(/^MSFT_/, 'Microsoft.Management.Infrastructure.CimInstance#ROOT/').replace(/#IncludeUserName$/, '')) : 'System.Object');
const methods: Record<string, string[]> = {
  'System.String': ['Contains', 'EndsWith', 'IndexOf', 'Replace', 'Split', 'StartsWith', 'Substring', 'ToLower', 'ToUpper', 'Trim'], 'System.DateTime': ['AddDays', 'AddHours', 'AddMinutes', 'ToShortDateString', 'ToString'],
  'System.Diagnostics.Process': ['Kill', 'Refresh', 'WaitForExit'], 'System.ServiceProcess.ServiceController': ['Start', 'Stop', 'Refresh'],
};
const keysOf = (v: Value) => (v instanceof Obj ? Object.keys(v.props).filter((k) => !k.startsWith('__')) : []);
const tests = ['EQ', 'NE', 'GT', 'GE', 'LT', 'LE', 'Like', 'NotLike', 'Match', 'NotMatch', 'Contains', 'NotContains', 'In', 'NotIn'];
const csv = (rows: Value[]) => {
  const names = keysOf(rows[0] ?? null);
  const q = (v: Value) => (v === null ? '' : `"${(Array.isArray(v) ? 'System.Object[]' : isDate(v) ? cell(v) : text(v)).replace(/"/g, '""')}"`);
  return [names.map((n) => `"${n}"`).join(','), ...rows.map((r) => names.map((n) => q(member(r, n))).join(','))];
};
function fromCsv(lines: string[], mark: string): Value[] {
  const cut = (l: string) => [...l.matchAll(new RegExp(`(?:^|${mark === '|' ? '\\|' : mark})(?:"((?:[^"]|"")*)"|([^${mark}]*))`, 'g'))].map((m) => (m[1] ?? m[2] ?? '').replace(/""/g, '"'));
  const all = lines.filter((l) => l && !l.startsWith('#TYPE'));
  const head = cut(all[0] ?? '');
  return all.slice(1).map((l) => { const x = cut(l); return new Obj('PSCustomObject', Object.fromEntries(head.map((h, i) => [h, x[i] ?? null]))); });
}
export const toJson = (v: Value, pad = '', deep = 0): string => {
  const more = `${pad}    `;
  if (v === null) return 'null';
  if (typeof v === 'number' || typeof v === 'boolean') return String(v);
  if (v instanceof Obj && v.type === 'Enum') return String(v.from);
  if (isDate(v)) return `"\\/Date(${v.getTime()})\\/"`;
  if (Array.isArray(v)) return v.length ? `[\n${v.map((x) => more + toJson(x, more, deep + 1)).join(',\n')}\n${pad}]` : '[]';
  const rows = v instanceof Table ? [...v.entries.values()] : v instanceof Obj && deep < 3 ? keysOf(v).map((k): [string, Value] => [k, v.props[k]!]) : null;
  return rows ? `{\n${rows.map(([k, x]) => `${more}${JSON.stringify(k)}:  ${toJson(x, more, deep + 1)}`).join(',\n')}\n${pad}}` : JSON.stringify(text(v));
};

export const objectCommands: Record<string, Cmd> = {
  'Where-Object': {
    params: `Property:0 Value:1 ${tests.map((t) => `${t}?`).join(' ')} Not?`, help: 'Lets only those objects through that pass a test', example: 'Get-Process | Where-Object { $_.CPU -gt 100 }',
    run: (c) => {
      const p = c.raw('Property');
      if (p instanceof Block) return c.input.filter((v) => { const r = c.call(p, v); return truthy(r.length === 1 ? r[0] : r); });
      const op = tests.find((t) => c.has(t));
      if (!p) throw new PsError('A test is missing. Write it in braces, for example { $_.Status -eq \'Running\' }.');
      return c.input.filter((v) => { const x = member(v, text(p)); return op ? truthy(operate(op.toLowerCase(), x, c.raw('Value'), () => {})) : c.has('Not') !== truthy(x); });
    },
  },
  'ForEach-Object': {
    params: 'Process:0 MemberName Begin End', help: 'Does something with each object', example: "1..3 | ForEach-Object { $_ * 2 }",
    run: (c) => {
      const p = c.raw('Process');
      const out = c.has('Begin') ? c.call(c.raw('Begin')) : [];
      const name = text(p) || c.str('MemberName');
      // A plain name is a property, or a method if there is no such property.
      for (const v of c.input) out.push(...(p instanceof Block ? c.call(p, v) : listOf(member(v, name) ?? (typeof v === 'string' || isDate(v) ? callMethod(v, name, []) : null))));
      if (c.has('End')) out.push(...c.call(c.raw('End')));
      return out;
    },
  },
  'Select-Object': {
    params: 'Property:0 First Last Skip Unique? ExpandProperty ExcludeProperty', help: 'Keeps only some properties, or only some objects', example: 'Get-Process | Select-Object Name, Id -First 5',
    run: (c) => {
      let rows = c.input.slice(c.num('Skip'));
      const once = (list: Value[]) => { const seen = new Set<string>(); return list.filter((v) => { const k = v instanceof Obj ? JSON.stringify(keysOf(v).map((n) => text(v.props[n]))) : text(v); if (seen.has(k)) return false; seen.add(k); return true; }); };
      const cut = (list: Value[]) => (c.has('First') ? list.slice(0, c.num('First')) : c.has('Last') ? list.slice(-c.num('Last')) : list);
      if (!c.has('Unique')) rows = cut(rows);
      if (c.has('ExpandProperty')) {
        const n = c.str('ExpandProperty');
        const out = rows.flatMap((v) => { if (v instanceof Obj && !keysOf(v).some((k) => k.toLowerCase() === n.toLowerCase())) { c.error(`Property "${n}" cannot be found.`); return []; } return listOf(member(v, n)); });
        return c.has('Unique') ? cut(once(out)) : out;
      }
      const asked = c.raw('Property');
      if (asked !== null) {
        const without = c.strs('ExcludeProperty').map(wildcard);
        const cols = columns(asked, rows.find((r) => r instanceof Obj), (b, v) => { const r = c.call(b, v); return r.length > 1 ? r : (r[0] ?? null); }).filter((k) => !without.some((x) => x.test(k.head)));
        rows = rows.map((v) => new Obj('PSCustomObject', Object.fromEntries(cols.map((k) => [k.head, typeof k.get === 'string' ? member(v, k.get) : k.get(v)])), undefined, v instanceof Obj ? v.from : undefined));
      }
      return c.has('Unique') ? cut(once(rows)) : rows;
    },
  },
  'Sort-Object': {
    params: 'Property:0 Descending? Unique? Top Bottom', help: 'Puts objects in order', example: 'Get-Process | Sort-Object CPU -Descending',
    run: (c) => {
      const by = listOf(c.raw('Property')).map((p): [(v: Value) => Value, boolean] => {
        if (p instanceof Block) return [(v) => c.call(p, v)[0] ?? null, c.has('Descending')];
        if (p instanceof Table) { const e = p.get('Expression'); return [(v) => (e instanceof Block ? (c.call(e, v)[0] ?? null) : member(v, text(e))), truthy(p.get('Descending'))]; }
        return [(v) => member(v, text(p)), c.has('Descending')];
      });
      if (!by.length) by.push([(v) => v, c.has('Descending')]);
      const rows = c.input.map((v): [Value, Value[]] => [v, by.map(([get]) => get(v))]).sort((a, b) => { for (let i = 0; i < by.length; i++) { const d = order(a[1][i]!, b[1][i]!); if (d) return by[i]![1] ? -d : d; } return 0; });
      const out = c.has('Unique') ? rows.filter((r, i) => !i || r[1].some((x, k) => order(x, rows[i - 1]![1][k]!) !== 0)) : rows;
      return (c.has('Top') ? out.slice(0, c.num('Top')) : c.has('Bottom') ? out.slice(-c.num('Bottom')) : out).map(([v]) => v);
    },
  },
  'Group-Object': {
    params: 'Property:0 NoElement?', help: 'Counts objects that share a value', example: 'Get-Service | Group-Object Status',
    run: (c) => {
      const p = listOf(c.raw('Property'));
      const groups = new Map<string, Value[]>();
      for (const v of c.input) { const k = p.length ? p.map((x) => cell(x instanceof Block ? (c.call(x, v)[0] ?? null) : member(v, text(x)))).join(', ') : cell(v); const old = groups.get(k.toLowerCase()); if (old) old.push(v); else groups.set(k.toLowerCase(), Object.assign([v], { label: k, first: p.length === 1 ? (p[0] instanceof Block ? (c.call(p[0], v)[0] ?? null) : member(v, text(p[0]))) : p.length ? k : v })); }
      return [...groups.values()].sort((a, b) => order((a as Value[] & { first: Value }).first, (b as Value[] & { first: Value }).first)).map((g) => new Obj(c.has('NoElement') ? 'Microsoft.PowerShell.Commands.GroupInfoNoElement' : 'Microsoft.PowerShell.Commands.GroupInfo', { Count: g.length, Name: (g as Value[] & { label: string }).label, ...(c.has('NoElement') ? {} : { Group: g }) }));
    },
  },
  'Measure-Object': {
    params: 'Property:0 Sum? Average? Maximum? Minimum? Line? Word? Character?', help: 'Counts objects, or adds up a property', example: 'Get-ChildItem | Measure-Object Length -Sum',
    run: (c) => {
      if (c.has('Line') || c.has('Word') || c.has('Character')) { const t = c.input.map(text); return new Obj('PSCustomObject', { Lines: c.has('Line') ? t.filter(Boolean).length : null, Words: c.has('Word') ? t.join(' ').split(/\s+/).filter(Boolean).length : null, Characters: c.has('Character') ? t.join('').length : null, Property: null }); }
      const n = c.str('Property');
      const all = n ? c.input.map((v) => member(v, n)).filter((v) => v !== null) : c.input;
      const nums = c.has('Sum') || c.has('Average') || c.has('Maximum') || c.has('Minimum') ? all.map(num) : [];
      const sum = nums.reduce((a, b) => a + b, 0);
      return new Obj('Microsoft.PowerShell.Commands.GenericMeasureInfo', { Count: all.length, Average: c.has('Average') ? sum / nums.length : null, Sum: c.has('Sum') ? sum : null, Maximum: c.has('Maximum') ? Math.max(...nums) : null, Minimum: c.has('Minimum') ? Math.min(...nums) : null, Property: n || null });
    },
  },
  'Get-Member': {
    params: 'Name:0 MemberType InputObject', help: 'Shows which properties an object has', example: 'Get-Process | Get-Member',
    run: (c) => {
      const given = c.has('InputObject') ? [c.raw('InputObject')] : c.input;
      if (!given.length) throw new PsError('You must specify an object for the Get-Member cmdlet. Send one through the pipe.');
      const want = c.strs('Name').map(wildcard);
      const kind = c.str('MemberType').toLowerCase();
      const seen = new Set<string>();
      const out: Value[] = [];
      for (const v of given) {
        const type = long(v);
        if (seen.has(type)) continue;
        seen.add(type);
        const rows = [...(methods[type] ?? ['Equals', 'GetHashCode', 'GetType', 'ToString']).map((m) => ({ Name: m, MemberType: 'Method', Definition: `${m}()` })), ...(typeof v === 'string' ? [{ Name: 'Length', MemberType: 'Property', Definition: 'int Length {get;}' }] : isDate(v) ? ['Date', 'Day', 'DayOfWeek', 'Hour', 'Minute', 'Month', 'Second', 'Year'].map((n) => ({ Name: n, MemberType: 'Property', Definition: `${kinds(member(v, n))} ${n} {get;}` })) : keysOf(v).sort((a, b) => a.localeCompare(b)).map((n) => ({ Name: n, MemberType: v instanceof Obj && v.type === 'PSCustomObject' ? 'NoteProperty' : 'Property', Definition: `${kinds((v as Obj).props[n]!)} ${n} {get;}` })))]
          .filter((r) => (!want.length || want.some((w) => w.test(r.Name))) && (!kind || kind.split(',').some((k) => (k.endsWith('s') ? r.MemberType.toLowerCase().includes(k.replace(/ies$/, 'y').replace(/s$/, '')) : r.MemberType.toLowerCase() === k || (k === 'property' && r.MemberType === 'NoteProperty')))));
        out.push(...rows.map((r) => new Obj('Microsoft.PowerShell.Commands.MemberDefinition', { TypeName: type, Name: r.Name, MemberType: choice(r.MemberType, r.MemberType === 'Method' ? 64 : r.MemberType === 'Property' ? 4 : 8), Definition: r.Definition }, r.Name)));
      }
      return out;
    },
  },
  'Format-Table': {
    params: 'Property:0 AutoSize? Wrap? HideTableHeaders? GroupBy', help: 'Shows objects as a table. Always the last step', example: 'Get-Process | Format-Table Name, Id, Path',
    run: (c) => {
      const rows = c.input.flatMap((v): Value[] => (v === null ? [] : v instanceof Table ? entriesOf(v) : [v]));
      if (!(rows[0] instanceof Obj)) return rows;
      const asked = c.raw('Property');
      const first = rows[0];
      const cols = asked === null ? (views[first.type]?.cols ?? keysOf(first).slice(0, 10).map((n) => ({ head: n, get: n }))) : columns(asked, first, (b, v) => c.call(b, v)[0] ?? null);
      return formatted(table(rows, cols, { wrap: c.has('Wrap'), heads: !c.has('HideTableHeaders') }));
    },
  },
  'Format-List': {
    params: 'Property:0 Force?', help: 'Shows every object as a list, one property on each line. Always the last step', example: 'Get-Service Spooler | Format-List *',
    run: (c) => {
      const rows = c.input.filter((v): v is Obj => v instanceof Obj);
      if (!rows.length) return c.input;
      const asked = c.raw('Property');
      // A name that does not exist is left out without a word.
      const cols = columns(asked ?? ['*'], rows[0], (b, v) => c.call(b, v)[0] ?? null).filter((k) => typeof k.get !== 'string' || rows.some((v) => keysOf(v).some((n) => n.toLowerCase() === (k.get as string).toLowerCase())));
      if (!cols.length) return [];
      return formatted(list(rows, cols.map((k) => ({ head: k.head, get: k.get, ...(k.f ? { f: k.f } : {}) }))));
    },
  },
  'Out-Null': { params: '', help: 'Throws the output away', run: () => undefined },
  'Out-Host': { params: 'Paging?', help: 'Shows the output', run: (c) => c.input },
  'Out-String': { params: 'Width Stream?', help: 'Turns objects into text', run: (c) => { const t = `${render(c.input)}\n`; return c.has('Stream') ? t.split('\n') : t; } },
  'Write-Output': { params: 'InputObject:0', help: 'Sends a value down the pipe', run: (c) => (c.has('InputObject') || !c.piped ? [...listOf(c.raw('InputObject')), ...listOf(c.raw('rest'))] : c.input) },
  'Write-Host': { params: 'Object:0 ForegroundColor BackgroundColor NoNewline? Separator', help: 'Shows text on the screen, and nowhere else', run: (c) => c.print(c.raw('Object') === null ? c.input.map(text).join('\n') : text(c.raw('Object'))) },
  'Write-Warning': { params: 'Message:0', help: 'Shows a warning', run: (c) => c.print(`WARNING: ${c.str('Message')}`) },
  'Write-Error': { params: 'Message:0', help: 'Reports a mistake', run: (c) => c.error(c.str('Message')) },
  'Export-Csv': {
    params: 'Path:0 NoTypeInformation? Append? Delimiter Encoding Force?', help: 'Saves objects as a table file that a spreadsheet can open', example: 'Get-Process | Select-Object Name, Id | Export-Csv processes.csv -NoTypeInformation',
    run: (c) => { if (!c.has('Path')) throw new PsError('You must specify either the -Path or -LiteralPath parameters, but not both.'); const head = c.has('NoTypeInformation') || c.has('Append') ? [] : [`#TYPE ${long(c.input[0] ?? null)}`]; const lines = csv(c.input); c.commands[c.has('Append') ? 'Add-Content' : 'Set-Content']!.run({ ...c, raw: (n) => (n === 'Value' ? [...head, ...(c.has('Append') ? lines.slice(1) : lines)] : c.raw(n)), has: (n) => n === 'Value' || c.has(n) }); },
  },
  'ConvertTo-Csv': { params: 'NoTypeInformation? Delimiter', help: 'Turns objects into lines of comma-separated text', run: (c) => [...(c.has('NoTypeInformation') ? [] : [`#TYPE ${long(c.input[0] ?? null)}`]), ...csv(c.input)] },
  'Import-Csv': { params: 'Path:0 Delimiter', help: 'Reads a table file and gives objects back', run: (c) => fromCsv(text(c.commands['Get-Content']!.run({ ...c, has: (n) => n === 'Raw' || n === 'Path' }) as Value).split(/\r?\n/), c.str('Delimiter', ',')) },
  'ConvertFrom-Csv': { params: 'Delimiter', help: 'Reads comma-separated text', run: (c) => fromCsv(c.input.flatMap((v) => text(v).split('\n')), c.str('Delimiter', ',')) },
  'ConvertTo-Json': { params: 'Depth Compress?', help: 'Turns objects into JSON', run: (c) => { const t = toJson(c.input.length === 1 ? c.input[0]! : c.input); return c.has('Compress') ? t.replace(/\n\s*/g, '').replace(/":\s+/g, '":') : t; } },
  'Compare-Object': {
    params: 'ReferenceObject:0 DifferenceObject:1 Property IncludeEqual?', help: 'Shows what is only in one of two lists', example: "Compare-Object (Get-Content before.txt) (Get-Content after.txt)",
    run: (c) => {
      const [a, b] = [listOf(c.raw('ReferenceObject')), c.has('DifferenceObject') ? listOf(c.raw('DifferenceObject')) : c.input];
      const names = c.strs('Property');
      const k = (v: Value) => (names.length ? names.map((n) => text(member(v, n))).join('\u0001') : text(v)).toLowerCase();
      const row = (v: Value, side: string) => new Obj('PSCustomObject', { ...(names.length ? Object.fromEntries(names.map((n) => [n, member(v, n)])) : { InputObject: v }), SideIndicator: side });
      const [ka, kb] = [a.map(k), b.map(k)];
      return [...(c.has('IncludeEqual') ? a.filter((v) => kb.includes(k(v))).map((v) => row(v, '==')) : []), ...b.filter((v) => !ka.includes(k(v))).map((v) => row(v, '=>')), ...a.filter((v) => !kb.includes(k(v))).map((v) => row(v, '<='))];
    },
  },
  'Tee-Object': { params: 'FilePath:0 Variable', help: 'Saves the output and passes it on', run: (c) => { if (c.has('Variable')) c.sh.scope.vars.set(c.str('Variable').toLowerCase(), c.input); else c.commands['Out-File']!.run(c); return c.input; } },
  'Get-Date': {
    params: 'Date:0 Format UFormat', help: 'Gives the date and the time', example: "(Get-Date).AddDays(-7)",
    run: (c) => { const d = c.has('Date') ? toDate(c.raw('Date')) : c.input.length ? toDate(c.input[0]) : at(c.w.now); return c.has('Format') ? operate('f', `{0:${c.str('Format')}}`, d, () => {}) : d; },
  },
  'New-TimeSpan': { params: 'Start:0 End:1 Days Hours Minutes Seconds', help: 'Gives the time between two moments', run: (c) => (c.has('Start') || c.has('End') ? span((c.has('End') ? toDate(c.raw('End')) : at(c.w.now)).getTime() - (c.has('Start') ? toDate(c.raw('Start')) : at(c.w.now)).getTime()) : span(c.num('Days') * 864e5 + c.num('Hours') * 36e5 + c.num('Minutes') * 6e4 + c.num('Seconds') * 1000)) },
  'New-Object': { params: 'TypeName:0 ArgumentList:1 Property', help: 'Makes a new object', run: (c) => { if (!/^(ps(custom)?object|system\.management\.automation\.pscustomobject)$/i.test(c.str('TypeName'))) throw new PsError(`This practice computer can only make PSObject, not ${c.str('TypeName')}.`); const p = c.raw('Property'); return new Obj('PSCustomObject', p instanceof Table ? Object.fromEntries(p.entries.values()) : {}); } },
  'Get-Variable': { params: 'Name:0 ValueOnly?', help: 'Shows what you have stored', run: (c) => { const re = wildcard(c.str('Name', '*')); const hits = [...c.sh.root.vars].filter(([k]) => re.test(k) && !['_', 'psitem', 'matches'].includes(k)); if (!hits.length && c.has('Name')) throw new PsError(`Cannot find a variable with the name '${c.str('Name')}'.`); return hits.map(([k, v]) => (c.has('ValueOnly') ? v : new Obj('PSCustomObject', { Name: k, Value: v }))); } },
  'Set-Variable': { params: 'Name:0 Value:1', help: 'Stores a value under a name. $name = value does the same', run: (c) => void c.sh.scope.vars.set(c.str('Name').toLowerCase(), c.raw('Value')) },
  'New-Variable': { params: 'Name:0 Value:1', help: 'Makes a new variable', run: (c) => { const n = c.str('Name').toLowerCase(); if (c.sh.scope.vars.has(n)) throw new PsError(`A variable with name '${c.str('Name')}' already exists.`); c.sh.scope.vars.set(n, c.raw('Value')); } },
  'Measure-Command': { params: 'Expression:0', help: 'Says how long something takes. Here, everything takes no time', run: (c) => { c.call(c.raw('Expression')); return span(0); } },
  'Add-Member': { params: 'NotePropertyName:0 NotePropertyValue:1 PassThru?', help: 'Gives an object one more property', run: (c) => { for (const v of c.input) if (v instanceof Obj) v.props[c.str('NotePropertyName')] = c.raw('NotePropertyValue'); return c.has('PassThru') ? c.input : undefined; } },
  'Start-Sleep': { params: 'Seconds:0 Milliseconds', help: 'Waits. Here it does not take any time', run: () => undefined },
  'Clear-Host': { params: '', help: 'Empties the screen', run: (c) => c.clear() },
  'Get-History': { params: '', help: 'Lists what you typed before', run: (c) => c.w.history.slice(0, -1).map((l, i) => new Obj('Microsoft.PowerShell.Commands.HistoryInfo', { Id: i + 1, CommandLine: l })) },
  'Get-Command': {
    params: 'Name:0 Noun Verb Module CommandType', help: 'Finds commands by name', example: 'Get-Command *process*',
    run: (c) => {
      const want = c.strs('Name').map(wildcard);
      const parts = (n: string) => n.split('-');
      const hits = Object.entries(c.commands).filter(([n, d]) => (!want.length || want.some((w) => w.test(n))) && (!c.has('Noun') || (n.includes('-') && wildcard(c.str('Noun')).test(parts(n)[1]!))) && (!c.has('Verb') || (n.includes('-') && wildcard(c.str('Verb')).test(parts(n)[0]!))) && (!c.has('Module') || wildcard(c.str('Module')).test(d.module ?? 'Microsoft.PowerShell.Utility')) && (d.module !== 'ActiveDirectory' || c.w.ad));
      if (!hits.length) throw new PsError(`The term '${c.str('Name')}' is not recognized as the name of a cmdlet, function, script file, or operable program.`);
      return hits.sort(([a], [b]) => a.localeCompare(b)).map(([n, d]) => new Obj('System.Management.Automation.CmdletInfo', { CommandType: n.includes('-') ? choice('Cmdlet', 8) : choice('Application', 32), Name: n, About: d.help }, n));
    },
  },
  'Get-Help': {
    params: 'Name:0 Examples? Full? Online?', help: 'Explains a command', example: 'Get-Help Stop-Process',
    run: (c) => {
      const asked = c.str('Name') || 'Get-Help';
      const n = Object.keys(c.commands).find((k) => k.toLowerCase() === (Object.hasOwn(aliases, asked.toLowerCase()) ? aliases[asked.toLowerCase()]! : asked).toLowerCase());
      if (!n) throw new PsError(`Get-Help could not find ${asked} in a help file in this session.`);
      const d = c.commands[n]!;
      const short = Object.entries(aliases).filter(([, v]) => v === n).map(([a]) => a);
      return ['', 'NAME', `    ${n}`, '', 'SYNOPSIS', `    ${d.help}.`, '', 'SYNTAX', `    ${n} ${d.params.split(' ').filter(Boolean).map((p) => { const [, name, flag, place] = /^(\w+)(\?)?(?::(\d))?$/.exec(p)!; return flag ? `[-${name}]` : place ? `[[-${name}] <value>]` : `[-${name} <value>]`; }).join(' ')}`, ...(short.length ? ['', 'ALIASES', `    ${short.join(', ')}`] : []), ...(d.example ? ['', 'EXAMPLE', `    PS C:\\> ${d.example}`] : []), ''].join('\n');
    },
  },
  'Get-Alias': { params: 'Name:0 Definition', help: 'Shows short names for commands', run: (c) => { const [n, d] = [wildcard(c.str('Name', '*')), wildcard(c.str('Definition', '*'))]; return Object.entries(aliases).filter(([a, k]) => n.test(a) && d.test(k)).map(([a, k]) => new Obj('System.Management.Automation.AliasInfo', { CommandType: 'Alias', Name: a, Definition: k, DisplayName: `${a} -> ${k}` }, a)); } },
  help: { params: 'Name:0', help: 'Shows what this practice computer can do', run: (c) => {
    if (c.has('Name')) return c.commands['Get-Help']!.run(c);
    const by = (names: string[]) => names.filter((n) => c.commands[n]).join(', ');
    return ['This practice computer knows a useful part of PowerShell. Good places to start:', '', `  Look around    ${by(['Get-ChildItem', 'Set-Location', 'Get-Content', 'Get-ItemProperty'])}`, `  The system     ${by(['Get-Process', 'Get-Service', 'Get-ScheduledTask', 'Get-NetTCPConnection', 'Get-LocalUser'])}`, `  Shape output   ${by(['Where-Object', 'Select-Object', 'Sort-Object', 'Group-Object', 'Format-List'])}`, `  Find commands  Get-Command *user*, Get-Help Get-Process`, '', 'Tab completes a name. The up arrow brings back earlier lines.'].join('\n');
  } },
};
