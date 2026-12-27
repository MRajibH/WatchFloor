import { bad, join, lines, ok, options, read, toRegex, unescape, write } from './common.ts';
import type { Cmd, World } from './types.ts';

/** The tools that change text as it passes through: sed, awk, tr, tee, diff, and printf. */
type Edit = { from: string; to: string | null; not: boolean; run: (line: string) => string | null; print: boolean };

function parseSed(script: string, extended: boolean): Edit[] | string {
  const all: Edit[] = [];
  let rest = script.trim();
  while (rest) {
    const m = /^(\/(?:[^/\\]|\\.)*\/|\d+|\$)?(?:,(\/(?:[^/\\]|\\.)*\/|\d+|\$))?\s*(!?)\s*([\s\S]*)$/.exec(rest)!;
    const [from, to, not] = [m[1] ?? '', m[2] ?? null, m[3] === '!'];
    let cmd = m[4]!;
    if (cmd[0] === 'd' || cmd[0] === 'p') {
      const shows = cmd[0] === 'p';
      all.push({ from, to, not, run: (l) => (shows ? l : null), print: shows });
      cmd = cmd.slice(1);
    } else if (cmd[0] === 's' && cmd.length > 3) {
      const mark = cmd[1]!;
      const parts = ['', ''];
      let i = 2;
      for (const k of [0, 1]) { for (; i < cmd.length && cmd[i] !== mark; i++) { if (cmd[i] !== '\\') parts[k] += cmd[i]!; else if (cmd[++i] === mark) parts[k] += mark; else parts[k] += `\\${cmd[i] ?? ''}`; } if (i++ >= cmd.length) return `sed: unterminated "s" command. It needs three ${mark} signs, as in s${mark}old${mark}new${mark}`; }
      const flags = /^[gpiI]*/.exec(cmd.slice(i))![0];
      const re = toRegex(parts[0]!, extended, `${flags.includes('g') ? 'g' : ''}${/i/i.test(flags) ? 'i' : ''}`);
      if (!re) return `sed: cannot read the pattern ${parts[0]}`;
      const into = (found: string[]) => parts[1]!.replace(/\\(\d)|\\(.)|&/g, (_, n: string, c: string) => (n ? (found[Number(n)] ?? '') : c ? (c === 'n' ? '\n' : c) : found[0]!));
      all.push({ from, to, not, run: (l) => l.replace(re, (...f: string[]) => into(f)), print: flags.includes('p') });
      cmd = cmd.slice(i + flags.length);
    } else return `sed: I cannot read "${rest}". Try s/old/new/`;
    if (cmd.trim() && !/^\s*;/.test(cmd)) return `sed: extra characters after a command: ${cmd.trim()}`;
    rest = cmd.replace(/^[\s;]+/, '');
  }
  return all;
}

function runSed(edits: Edit[], text: string, quiet: boolean, extended: boolean): string[] {
  const all = lines(text);
  const inside = edits.map(() => false);
  const hits = (mark: string, line: string, n: number) => (mark === '$' ? n === all.length : /^\d+$/.test(mark) ? n === Number(mark) : (toRegex(mark.slice(1, -1), extended)?.test(line) ?? false));
  return all.flatMap((original, i) => {
    let line = original;
    const extra: string[] = [];
    for (const [k, e] of edits.entries()) {
      let on = !e.from;
      if (e.from && e.to === null) on = hits(e.from, line, i + 1);
      else if (e.from && e.to !== null) { if (inside[k]) { on = true; if (hits(e.to, line, i + 1)) inside[k] = false; } else if (hits(e.from, line, i + 1)) { on = true; inside[k] = !(/^\d+$/.test(e.to) && Number(e.to) <= i + 1); } }
      if (on === e.not) continue;
      const next = e.run(line);
      if (next === null) return extra;
      if (e.print && (next !== line || e.run(line) === line)) extra.push(next);
      line = next;
    }
    return quiet ? extra : [...extra, line];
  });
}

/** One rule of awk: a test, and what to print. Enough for logs, and honest about the rest. */
function awkValue(raw: string, f: string[], n: number): string {
  const t = raw.trim();
  if (/^".*"$/s.test(t)) return unescape(t.slice(1, -1));
  if (t === '$0') return f[0]!;
  if (t === 'NR') return String(n);
  if (t === 'NF') return String(f.length - 1);
  if (t === '$NF') return f.at(-1)!;
  const back = /^\$\(NF\s*-\s*(\d+)\)$/.exec(t);
  if (back) return f[f.length - 1 - Number(back[1])] ?? '';
  if (/^\$\d+$/.test(t)) return f[Number(t.slice(1))] ?? '';
  if (/^-?\d+(\.\d+)?$/.test(t)) return t;
  throw new Error(`awk: this practice shell cannot read ${t}. It knows $1, $NF, NR, and text in quotes.`);
}
const pieces = (text: string) => text.match(/"(?:[^"\\]|\\.)*"|\$\(NF\s*-\s*\d+\)|\$?\w+(?:\.\d+)?|,/g) ?? [];

function runAwk(program: string, text: string, sep: string): string[] {
  const m = /^\s*([^{]*?)\s*(?:\{\s*(.*?)\s*\})?\s*$/s.exec(program);
  if (!m || (!m[1] && !m[2])) throw new Error('awk: write a program such as \'{print $1}\'');
  const action = m[2] ?? 'print';
  if (!/^print\b/.test(action) || action.includes(';')) throw new Error('awk: this practice shell only knows print. For counting, use sort | uniq -c.');
  const test = (cond: string, f: string[], n: number): boolean => {
    const or = cond.split('||');
    if (or.length > 1) return or.some((c) => test(c, f, n));
    const and = cond.split('&&');
    if (and.length > 1) return and.every((c) => test(c, f, n));
    const c = cond.trim();
    if (c.startsWith('!/')) return !test(c.slice(1), f, n);
    const bare = /^\/(.*)\/$/s.exec(c);
    if (bare) return toRegex(bare[1]!, true)!.test(f[0]!);
    const x = /^(\S+)\s*(!~|~|==|!=|>=|<=|>|<)\s*(.+)$/s.exec(c);
    if (!x) { const v = awkValue(c, f, n); return v !== '' && v !== '0'; }
    const a = awkValue(x[1]!, f, n);
    if (x[2] === '~' || x[2] === '!~') return toRegex(x[3]!.trim().replace(/^[/"]|[/"]$/g, ''), true)!.test(a) === (x[2] === '~');
    const b = awkValue(x[3]!, f, n);
    const num = a !== '' && b !== '' && !Number.isNaN(Number(a)) && !Number.isNaN(Number(b));
    const d = num ? Number(a) - Number(b) : a < b ? -1 : a > b ? 1 : 0;
    return { '==': d === 0, '!=': d !== 0, '>': d > 0, '<': d < 0, '>=': d >= 0, '<=': d <= 0 }[x[2] as '=='];
  };
  return lines(text).flatMap((line, i) => {
    const parts = sep ? line.split(sep.length === 1 ? sep : toRegex(sep, true)!) : line.trim().split(/\s+/).filter(Boolean);
    const f = [line, ...parts];
    if (m[1] && !test(m[1], f, i + 1)) return [];
    const what = action.slice(5).trim();
    if (!what) return [line];
    return [pieces(what).map((p) => (p === ',' ? ' ' : awkValue(p, f, i + 1))).join('')];
  });
}

const setOf = (spec: string): string[] => {
  const t = unescape(spec).replace(/\[:upper:\]/g, 'A-Z').replace(/\[:lower:\]/g, 'a-z').replace(/\[:digit:\]/g, '0-9').replace(/\[:space:\]/g, ' \t\n');
  const out: string[] = [];
  for (let i = 0; i < t.length; i++) { if (t[i + 1] === '-' && i + 2 < t.length) { for (let c = t.charCodeAt(i); c <= t.charCodeAt(i + 2); c++) out.push(String.fromCharCode(c)); i += 2; } else out.push(t[i]!); }
  return out;
};

/** The shortest list of changes between two files, in the classic format. */
function diff(a: string[], b: string[]): string[] {
  const best = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) best[i]![j] = a[i] === b[j] ? best[i + 1]![j + 1]! + 1 : Math.max(best[i + 1]![j]!, best[i]![j + 1]!);
  const out: string[] = [];
  const span = (from: number, to: number) => (to <= from ? String(from) : `${from}${to > from + 1 ? `,${to}` : ''}`);
  for (let i = 0, j = 0; i < a.length || j < b.length;) {
    if (i < a.length && j < b.length && a[i] === b[j]) { i++; j++; continue; }
    const [i0, j0] = [i, j];
    while ((i < a.length || j < b.length) && !(i < a.length && j < b.length && a[i] === b[j])) { if (j >= b.length || (i < a.length && best[i + 1]![j]! >= best[i]![j + 1]!)) i++; else j++; }
    const kind = i === i0 ? 'a' : j === j0 ? 'd' : 'c';
    out.push(`${kind === 'a' ? i0 : span(i0 + 1, i + (i > i0 + 1 ? 0 : 1))}${kind}${kind === 'd' ? j0 : span(j0 + 1, j + (j > j0 + 1 ? 0 : 1))}`, ...a.slice(i0, i).map((l) => `< ${l}`), ...(kind === 'c' ? ['---'] : []), ...b.slice(j0, j).map((l) => `> ${l}`));
  }
  return out;
}

const guard = (f: () => string[], errors: string[]) => { try { return join(f(), errors); } catch (e) { return bad((e as Error).message, 2); } };

export const textTools: Record<string, Cmd> = {
  sed: {
    group: 'text', help: "Change text as it passes: sed 's/old/new/g' file. -i saves it, -n with p shows chosen lines",
    run: (args, w, stdin) => {
      const save = args.some((a) => /^-[a-zA-Z]*i/.test(a));
      const { flags, rest, has } = options(args.map((a) => (/^-[nEr]*i/.test(a) ? a.replace('i', '') : a)).filter((a) => a !== '-'), 'e');
      const script = flags.get('e') ?? rest.shift();
      if (script === undefined) return bad("Usage: sed 's/old/new/' FILE");
      const ext = has('E', 'r');
      const edits = parseSed(script, ext);
      if (typeof edits === 'string') return bad(edits);
      const { texts, errors } = read('sed', w, rest, stdin);
      if (!save) return join(texts.flatMap(([, t]) => runSed(edits, t, has('n'), ext)), errors);
      for (const [p, t] of texts) { const r = write(w, p, () => { const o = runSed(edits, t, has('n'), ext); return o.length ? `${o.join('\n')}\n` : ''; }, 'sed: couldn\'t open file'); if (r.code) return r; }
      return join([], errors);
    },
  },
  awk: { group: 'text', help: "Pick parts of a line by position: awk '{print $1, $NF}' file", run: (a, w, s) => { const { flags, rest } = options(a, 'F'); const program = rest.shift(); if (program === undefined) return bad("Usage: awk '{print $1}' FILE"); const { texts, errors } = read('awk', w, rest, s); return guard(() => texts.flatMap(([, t]) => runAwk(program, t, unescape(flags.get('F') ?? ''))), errors); } },
  tr: { group: 'text', help: "Swap or delete characters: tr 'a-z' 'A-Z'", run: (a, _, s) => { const { rest, has } = options(a); if (s === null) return bad('tr: send text in with a | sign'); const from = setOf(rest[0] ?? ''); const to = setOf(rest[1] ?? ''); let out = [...s].flatMap((c) => { const i = from.lastIndexOf(c); return i < 0 ? [c] : has('d') ? [] : has('s') && !to.length ? [c] : [to[Math.min(i, to.length - 1)] ?? c]; }).join(''); if (has('s')) { const squeeze = to.length ? to : from; out = [...out].filter((c, i, all) => !(c === all[i - 1] && squeeze.includes(c))).join(''); } return out.endsWith('\n') ? ok(out.slice(0, -1)) : { out, code: 0, bare: true }; } },
  tee: { group: 'text', help: 'Save what passes through to a file, and show it too. -a adds to the end', run: (a, w, s) => { const { rest, has } = options(a); for (const p of rest) { const r = p === '/dev/null' ? ok() : write(w, p, (old) => (has('a') ? (old ?? '') : '') + (s ?? ''), 'tee'); if (r.code) return r; } return ok((s ?? '').replace(/\n$/, '')); } },
  diff: { group: 'text', help: 'Show the lines in which two files differ', run: (a, w) => { const { rest } = options(a); if (rest.length !== 2) return bad('diff: name two files', 2); const { texts, errors } = read('diff', w, rest, null); if (errors.length) return bad(errors.join('\n'), 2); const out = diff(lines(texts[0]![1]), lines(texts[1]![1])); return { out: out.join('\n'), code: out.length ? 1 : 0 }; } },
  printf: { group: 'text', help: 'Print text in an exact shape: printf "%-10s %5d\\n" name 42', run: ([f = '', ...values]) => { const shape = unescape(f); const holes = (shape.match(/%-?0?\d*[sd]/g) ?? []).length; let out = ''; let i = 0; do out += shape.replace(/%(-?)(0?)(\d*)([sd%])/g, (_, left: string, zero: string, width: string, kind: string) => { if (kind === '%') return '%'; const v = values[i++] ?? (kind === 'd' ? '0' : ''); return left ? v.padEnd(Number(width)) : v.padStart(Number(width), zero && kind === 'd' ? '0' : ' '); }); while (holes && i < values.length); return { out, code: 0, bare: true }; } },
  seq: { group: 'text', help: 'Count: seq 1 5', run: (a) => { const n = a.map(Number); if (!n.length || n.some(Number.isNaN)) return bad('seq: write numbers, such as seq 1 5'); const [from, to] = n.length > 1 ? [n[0]!, n.at(-1)!] : [1, n[0]!]; const step = n.length > 2 ? n[1]! : 1; return ok(Array.from({ length: Math.max(0, Math.min(5000, Math.floor((to - from) / step) + 1)) }, (_, i) => from + i * step).join('\n')); } },
  basename: { group: 'text', help: 'Keep only the last part of a path', run: ([p = '', end = '']) => { const n = p.replace(/\/+$/, '').split('/').pop() ?? ''; return ok(end && n !== end && n.endsWith(end) ? n.slice(0, -end.length) : n); } },
  dirname: { group: 'text', help: 'Keep the path without its last part', run: ([p = '']) => ok(p.includes('/') ? p.replace(/\/+$/, '').replace(/\/[^/]*$/, '') || '/' : '.') },
  less: { group: 'files', help: 'Read a long file. Here it shows all of it, so you can scroll', run: (a, w, s) => { const { texts, errors } = read('less', w, options(a).rest, s); return join(texts.map(([, t]) => t.replace(/\n$/, '')), errors); } },
};

export type { World };
