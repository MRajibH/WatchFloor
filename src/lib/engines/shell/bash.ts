import { bad, needRoot, pattern, write } from './common.ts';
import { can, lookup } from './fs.ts';
import type { Cmd, Result, World } from './types.ts';

/**
 * A small Bash. It reads a line or a whole script into a tree and then walks it:
 * variables, quoting, $( ), pipes, redirects, if, for, while, functions, and tests.
 * tests/unit/bash.test.ts compares its answers with the real Bash.
 */
export class BashError extends Error {}
class Exit { code: number; constructor(code: number) { this.code = code; } }
class Jump { kind: 'break' | 'continue' | 'return'; code: number; constructor(kind: Jump['kind'], code = 0) { this.kind = kind; this.code = code; } }

type Redir = { fd: 1 | 2 | 12; to: string; more: boolean } | { fd: 0; from: string } | { join: 1 | 2 };
type Node = { line: number; redirs?: Redir[] } & (
  | { t: 'cmd'; assigns: [string, string][]; words: string[] } | { t: 'pipe'; parts: Node[] } | { t: 'and' | 'or'; a: Node; b: Node } | { t: 'not'; a: Node } | { t: 'seq'; list: Node[] }
  | { t: 'if'; tests: [Node, Node][]; other?: Node } | { t: 'for'; name: string; words: string[]; body: Node } | { t: 'while'; cond: Node; body: Node; until: boolean }
  | { t: 'fn'; name: string; body: Node } | { t: 'group'; body: Node; apart?: boolean } | { t: 'cond'; words: string[] } | { t: 'math'; text: string });
type Token = { k: 'word' | 'op' | 'end'; v: string; line: number };

const ops = ['2>&1', '1>&2', '>&2', '&>>', '&>', '2>>', '2>', '>>', '&&', '||', ';;', '|&', '|', '>', '<', ';', '&', '(', ')'];

/** Reads to the end of a quoted or bracketed piece, and returns the place after it. */
function skip(s: string, i: number): number {
  const c = s[i];
  if (c === "'") { const e = s.indexOf("'", i + 1); if (e < 0) throw new BashError('A single quote is not closed.'); return e + 1; }
  if (c === '"') { for (let j = i + 1; j < s.length; j++) { if (s[j] === '\\') j++; else if (s[j] === '"') return j + 1; else if (s[j] === '$' && s[j + 1] === '(') j = skip(s, j) - 1; } throw new BashError('A double quote is not closed.'); }
  if (c === '`') { const e = s.indexOf('`', i + 1); if (e < 0) throw new BashError('A backtick is not closed.'); return e + 1; }
  const open = s[i + 1]!, close = open === '(' ? ')' : '}';
  let depth = 0;
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === '\\') { j++; continue; }
    if (s[j] === "'" && open === '{') continue;
    if (s[j] === '"' || s[j] === "'" || s[j] === '`') { j = skip(s, j) - 1; continue; }
    if (s[j] === open) depth++;
    if (s[j] === close && --depth === 0) return j + 1;
  }
  throw new BashError(`A ${open} is not closed.`);
}

function lex(text: string): Token[] {
  const s = text.replace(/\\\n/g, ' ');
  const out: Token[] = [];
  let line = 1;
  for (let i = 0; i < s.length;) {
    const c = s[i]!;
    if (c === '\n') { out.push({ k: 'end', v: '\n', line: line++ }); i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '#') { while (i < s.length && s[i] !== '\n') i++; continue; }
    if (s.startsWith('((', i)) { const e = skip(` ${s.slice(i)}`, 0) - 1; out.push({ k: 'word', v: s.slice(i, i + e), line }); i += e; continue; }
    const op = ops.find((o) => s.startsWith(o, i));
    if (op) { out.push({ k: op === ';' ? 'end' : 'op', v: op, line }); i += op.length; continue; }
    const from = i;
    while (i < s.length) {
      const d = s[i]!;
      if (d === '\\') { i += 2; continue; }
      if (d === '"' || d === "'" || d === '`' || (d === '$' && (s[i + 1] === '(' || s[i + 1] === '{'))) { i = skip(s, i); continue; }
      if (/[\s|&;<>()]/.test(d)) break;
      i++;
    }
    const v = s.slice(from, i);
    out.push({ k: 'word', v, line });
    line += (v.match(/\n/g) ?? []).length;
  }
  return out;
}

const reserved = ['if', 'then', 'elif', 'else', 'fi', 'for', 'while', 'until', 'do', 'done', 'in', '{', '}', '!'];

export function parse(text: string): Node {
  const toks = lex(text);
  let i = 0;
  const here = () => toks[i]?.line ?? toks.at(-1)?.line ?? 1;
  const isWord = (v: string) => toks[i]?.k === 'word' && toks[i]!.v === v;
  const isOp = (v: string) => toks[i]?.k === 'op' && toks[i]!.v === v;
  const wrong = (): never => { throw new BashError(toks[i] ? `syntax error near unexpected token \`${toks[i]!.v === '\n' ? 'newline' : toks[i]!.v}'` : 'syntax error: unexpected end of file. Something that was opened is not finished.'); };
  const need = (v: string) => { if (!isWord(v)) wrong(); i++; };
  const ends = () => { while (toks[i]?.k === 'end' || isOp('&')) i++; };

  const seq = (...stop: string[]): Node => {
    const line = here();
    const list: Node[] = [];
    for (ends(); i < toks.length && !stop.some(isWord) && !isOp(')'); ends()) {
      list.push(either());
      if (i < toks.length && toks[i]!.k !== 'end' && !isOp('&') && !isOp(')') && !stop.some(isWord)) wrong();
    }
    if (stop.length && i >= toks.length) wrong();
    return { t: 'seq', list, line };
  };
  const either = (): Node => { let a = pipe(); while (isOp('&&') || isOp('||')) { const t = isOp('&&') ? 'and' as const : 'or' as const; i++; while (toks[i]?.k === 'end') i++; const b = pipe(); a = { t, a, b, line: a.line }; } return a; };
  const pipe = (): Node => {
    const line = here();
    if (isWord('!')) { i++; return { t: 'not', a: pipe(), line }; }
    const parts = [single()];
    while (isOp('|') || isOp('|&')) { i++; while (toks[i]?.k === 'end') i++; parts.push(single()); }
    return parts.length > 1 ? { t: 'pipe', parts, line } : parts[0]!;
  };
  const redirs = (): Redir[] => {
    const all: Redir[] = [];
    while (toks[i]?.k === 'op') {
      const v = toks[i]!.v;
      if (v === '2>&1') { i++; all.push({ join: 1 }); continue; }
      if (v === '>&2' || v === '1>&2') { i++; all.push({ join: 2 }); continue; }
      if (!['>', '>>', '<', '2>', '2>>', '&>', '&>>'].includes(v)) break;
      i++;
      if (toks[i]?.k !== 'word') throw new BashError(`Write a file name after ${v}.`);
      const name = toks[i++]!.v;
      if (v === '<') all.push({ fd: 0, from: name });
      else all.push({ fd: v.startsWith('2') ? 2 : v.startsWith('&') ? 12 : 1, to: name, more: v.endsWith('>>') });
    }
    return all;
  };
  const single = (): Node => {
    const line = here();
    const t = toks[i];
    if (!t || t.k === 'end') wrong();
    let node: Node;
    if (isOp('(')) { i++; const body = seq(); if (!isOp(')')) wrong(); i++; node = { t: 'group', body, apart: true, line }; }
    else if (t!.k === 'op' && !['<', '>', '>>', '2>'].includes(t!.v)) return wrong();
    else if (isWord('{')) { i++; const body = seq('}'); need('}'); node = { t: 'group', body, line }; }
    else if (isWord('if')) {
      const tests: [Node, Node][] = [];
      let other: Node | undefined;
      do { i++; const c = seq('then'); need('then'); tests.push([c, seq('elif', 'else', 'fi')]); } while (isWord('elif'));
      if (isWord('else')) { i++; other = seq('fi'); }
      need('fi');
      node = { t: 'if', tests, ...(other ? { other } : {}), line };
    } else if (isWord('while') || isWord('until')) { const until = isWord('until'); i++; const cond = seq('do'); need('do'); const body = seq('done'); need('done'); node = { t: 'while', cond, body, until, line }; }
    else if (isWord('for')) {
      i++;
      const name = toks[i++]?.v ?? '';
      if (!/^[A-Za-z_]\w*$/.test(name)) throw new BashError(`\`${name}': not a valid name after for`);
      const words: string[] = [];
      if (isWord('in')) { i++; while (toks[i]?.k === 'word') words.push(toks[i++]!.v); } else words.push('"$@"');
      ends(); need('do'); const body = seq('done'); need('done');
      node = { t: 'for', name, words, body, line };
    } else if (isWord('[[')) { i++; const words: string[] = []; while (i < toks.length && !isWord(']]')) { if (toks[i]!.k === 'end') wrong(); words.push(toks[i++]!.v); } need(']]'); node = { t: 'cond', words, line }; }
    else if (t!.k === 'word' && t!.v.startsWith('((')) { i++; node = { t: 'math', text: t!.v.slice(2, -2), line }; }
    else if (t!.k === 'word' && toks[i + 1]?.v === '(' && toks[i + 1]?.k === 'op' && toks[i + 2]?.v === ')') { i += 3; ends(); node = { t: 'fn', name: t!.v, body: single(), line }; return node; }
    else {
      const assigns: [string, string][] = [];
      const words: string[] = [];
      const found: Redir[] = [];
      if (reserved.includes(t!.v) && t!.k === 'word' && t!.v !== 'in') wrong();
      for (;;) {
        found.push(...redirs());
        if (toks[i]?.k !== 'word') break;
        const v = toks[i++]!.v;
        const a = words.length ? null : /^([A-Za-z_]\w*)=(.*)$/s.exec(v);
        if (a) assigns.push([a[1]!, a[2]!]); else words.push(v);
      }
      return { t: 'cmd', assigns, words, line, ...(found.length ? { redirs: found } : {}) };
    }
    const extra = redirs();
    return extra.length ? { ...node, redirs: extra } : node;
  };
  const tree = seq();
  if (i < toks.length) wrong();
  return tree;
}

// Running ---------------------------------------------------------------------
type Input = { text: string } | null;
type Io = { inp: Input; out: (t: string) => void; err: (t: string) => void; cond?: boolean };
export type Shell = { w: World; vars: Map<string, string>; args: string[]; name: string; last: number; fns: Map<string, Node>; steps: number; flags: Set<string>; clear?: boolean; commands: Record<string, Cmd>; first: string[] | null; inScript: boolean };
const LIMIT = 30_000;

export const newShell = (w: World, commands: Record<string, Cmd>): Shell => ({ w, vars: new Map(), args: [], name: 'bash', last: 0, fns: new Map(), steps: 0, flags: new Set(), commands, first: null, inScript: false });

function variable(sh: Shell, name: string): string | undefined {
  if (/^\d+$/.test(name)) return name === '0' ? sh.name : sh.args[Number(name) - 1];
  const fixed: Record<string, () => string> = { '?': () => String(sh.last), '#': () => String(sh.args.length), '@': () => sh.args.join(' '), '*': () => sh.args.join(' '), $: () => '4242' };
  if (fixed[name]) return fixed[name]();
  const own = sh.vars.get(name);
  if (own !== undefined) return own;
  const w = sh.w;
  return ({ HOME: w.home, USER: w.user, LOGNAME: w.user, PWD: w.cwd, HOSTNAME: w.host, SHELL: '/bin/bash', PATH: '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin', EUID: String(w.user === 'root' ? 0 : w.uid), UID: String(w.uid) } as Record<string, string>)[name];
}

const globRe = (p: string, flags = '') => pattern(`^${p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*/g, '[\\s\\S]*').replace(/\?/g, '[\\s\\S]').replace(/\[!/g, '[^')}$`, flags);

function parameter(sh: Shell, body: string): string {
  if (/^#\w+$/.test(body) || body === '#@') return String(body === '#@' ? sh.args.length : (variable(sh, body.slice(1)) ?? '').length);
  const m = /^(\w+|[@*#?$])(?:(:?[-=+?]|%%|%|##|#|\/\/|\/|\^\^|,,|:)(.*))?$/s.exec(body);
  if (!m) throw new BashError(`\${${body}}: bad substitution`);
  const [, name, op, raw = ''] = m as unknown as [string, string, string | undefined, string];
  const v = variable(sh, name);
  if (!op) return known(sh, name, v);
  const arg = () => words(sh, raw, false).join(' ');
  if (/^:?[-=+?]$/.test(op)) {
    const empty = v === undefined || (op.startsWith(':') && v === '');
    const kind = op.at(-1);
    if (kind === '+') return empty ? '' : arg();
    if (!empty) return v!;
    if (kind === '?') { throw new BashError(`${name}: ${arg() || 'parameter null or not set'}`); }
    if (kind === '=') sh.vars.set(name, arg());
    return arg();
  }
  const text = v ?? '';
  if (op === '^^') return text.toUpperCase();
  if (op === ',,') return text.toLowerCase();
  if (op === ':') { const [a, b] = raw.split(':').map((x) => math(sh, x)); return b === undefined ? text.slice(a) : text.slice(a, a! + b); }
  if (op === '/' || op === '//') { const cut = raw.search(/(?<!\\)\//); const [from, to] = [cut < 0 ? raw : raw.slice(0, cut), cut < 0 ? '' : raw.slice(cut + 1)]; return text.replace(new RegExp(globRe(from)!.source.slice(1, -1), op === '//' ? 'g' : ''), () => words(sh, to, false).join(' ')); }
  const p = globRe(arg())!;
  const cuts = Array.from({ length: text.length + 1 }, (_, i) => i);
  if (op[0] === '#') { const at = (op === '##' ? [...cuts].reverse() : cuts).find((i) => p.test(text.slice(0, i))); return at === undefined ? text : text.slice(at); }
  const at = (op === '%%' ? cuts : [...cuts].reverse()).find((i) => p.test(text.slice(i)));
  return at === undefined ? text : text.slice(0, at);
}
function known(sh: Shell, name: string, v: string | undefined): string {
  if (v === undefined && sh.flags.has('u')) throw new BashError(`${/^\d+$/.test(name) ? `$${name}` : name}: unbound variable`);
  return v ?? '';
}

export function math(sh: Shell, raw: string): number {
  const text = raw.includes('$(') || raw.includes('`') ? (words(sh, raw, false)[0] ?? '') : raw;
  const t = text.replace(/\$\{?(\w+|#|\?)\}?/g, (_, n: string) => variable(sh, n) ?? '0').match(/\d+|[A-Za-z_]\w*|\+\+|--|<=|>=|==|!=|&&|\|\||[-+*/%]=|[-+*/%()<>!=]/g) ?? [];
  let i = 0;
  const value = (n: string) => { const v = variable(sh, n); return v === undefined || v === '' ? 0 : /^-?\d+$/.test(v) ? Number(v) : v === n ? 0 : math(sh, v); };
  const levels: Record<string, (a: number, b: number) => number>[] = [
    { '||': (a, b) => Number(Boolean(a || b)) }, { '&&': (a, b) => Number(Boolean(a && b)) }, { '==': (a, b) => Number(a === b), '!=': (a, b) => Number(a !== b) },
    { '<': (a, b) => Number(a < b), '>': (a, b) => Number(a > b), '<=': (a, b) => Number(a <= b), '>=': (a, b) => Number(a >= b) }, { '+': (a, b) => a + b, '-': (a, b) => a - b },
    { '*': (a, b) => a * b, '/': (a, b) => { if (!b) throw new BashError('division by 0'); return Math.trunc(a / b); }, '%': (a, b) => { if (!b) throw new BashError('division by 0'); return a % b; } },
  ];
  const level = (n: number): number => { if (n === levels.length) return unary(); let a = level(n + 1); while (t[i] !== undefined && Object.hasOwn(levels[n]!, t[i]!)) { const f = levels[n]![t[i++]!]!; a = f(a, level(n + 1)); } return a; };
  const unary = (): number => {
    const x = t[i++];
    if (x === undefined) return 0;
    if (x === '-') return -unary();
    if (x === '+') return unary();
    if (x === '!') return Number(!unary());
    if (x === '(') { const v = level(0); if (t[i++] !== ')') throw new BashError('A bracket is missing in the calculation.'); return v; }
    if (x === '++' || x === '--') { const n = t[i++]!; const v = value(n) + (x === '++' ? 1 : -1); sh.vars.set(n, String(v)); return v; }
    if (/^\d/.test(x)) return Number(x);
    if (!/^\w/.test(x)) throw new BashError(`${text.trim()}: syntax error in the calculation`);
    if (t[i] === '++' || t[i] === '--') { const v = value(x); sh.vars.set(x, String(v + (t[i++] === '++' ? 1 : -1))); return v; }
    if (/^[-+*/%]?=$/.test(t[i] ?? '')) { const op = t[i++]!; const right = level(0); const v = op === '=' ? right : { '+=': value(x) + right, '-=': value(x) - right, '*=': value(x) * right, '/=': Math.trunc(value(x) / right), '%=': value(x) % right }[op as '+=']; sh.vars.set(x, String(v)); return v; }
    return value(x);
  };
  const v = level(0);
  if (i < t.length) throw new BashError(`${text.trim()}: syntax error in the calculation`);
  return v;
}

const capture = (sh: Shell, code: string, err: Io['err']): string => {
  let out = '';
  // A command in $( ) runs in its own copy of the shell, so its variables do not leak out.
  const inner: Shell = { ...sh, vars: new Map(sh.vars), flags: new Set(sh.flags) };
  const cwd = sh.w.cwd;
  try { inner.last = run(inner, parse(code), { inp: null, out: (t) => { out += t; }, err }); } catch (e) { if (!(e instanceof Exit)) throw e; inner.last = e.code; }
  sh.w.cwd = cwd; sh.steps = inner.steps; sh.last = inner.last;
  return out.replace(/\n+$/, '');
};
let errSink: Io['err'] = () => {};

/** Expands one word. With `split`, unquoted results break at spaces and * finds files, exactly where Bash does it. */
export function words(sh: Shell, raw: string, split = true): string[] {
  const list: { text: string; glob: string; has: boolean }[] = [{ text: '', glob: '', has: false }];
  const cur = () => list[list.length - 1]!;
  const safe = (t: string) => t.replace(/[*?[\]\\]/g, '\\$&');
  const add = (t: string, quoted: boolean) => { const c = cur(); c.text += t; c.glob += quoted ? safe(t) : t; if (quoted || t) c.has = true; };
  const loose = (t: string) => { if (!split) return add(t, true); const parts = t.split(/[ \t\n]+/); parts.forEach((p, k) => { if (k) list.push({ text: '', glob: '', has: false }); if (p) add(p, false); }); };
  const dollar = (i: number, quoted: boolean): number => {
    const put = (t: string) => (quoted ? add(t, true) : loose(t));
    if (raw.startsWith('$((', i)) { const e = skip(raw, i); put(String(math(sh, raw.slice(i + 3, e - 2)))); return e; }
    if (raw[i + 1] === '(') { const e = skip(raw, i); put(capture(sh, raw.slice(i + 2, e - 1), errSink)); return e; }
    if (raw[i + 1] === '{') { const e = skip(raw, i); put(parameter(sh, raw.slice(i + 2, e - 1))); return e; }
    const m = /^\$(\w[\w]*|[?#@*$])/.exec(raw.slice(i));
    if (!m) { add('$', true); return i + 1; }
    const name = /^\d/.test(m[1]!) ? m[1]![0]! : m[1]!;
    if (name === '@' && quoted) { sh.args.forEach((a, k) => { if (k) list.push({ text: '', glob: '', has: false }); add(a, true); }); return i + 2; }
    put(known(sh, name, variable(sh, name)));
    return i + 1 + name.length;
  };
  if (split) {
    const range = /^([^{}$'"]*)\{(-?\d+)\.\.(-?\d+)\}([^{}]*)$/.exec(raw);
    if (range) { const [a, b] = [Number(range[2]), Number(range[3])]; return Array.from({ length: Math.min(5000, Math.abs(b - a) + 1) }, (_, k) => `${range[1]}${a + (b >= a ? k : -k)}${range[4]}`); }
    const pick = /^([^{}$'"]*)\{([^{}]*,[^{}]*)\}([^{}]*)$/.exec(raw);
    if (pick) return pick[2]!.split(',').flatMap((x) => words(sh, `${pick[1]}${x}${pick[3]}`));
  }
  for (let i = 0; i < raw.length;) {
    const c = raw[i]!;
    if (c === '\\') { add(raw[i + 1] ?? '', true); i += 2; }
    else if (c === "'") { const e = skip(raw, i); add(raw.slice(i + 1, e - 1), true); i = e; }
    else if (c === '`') { const e = skip(raw, i); loose(capture(sh, raw.slice(i + 1, e - 1), errSink)); i = e; }
    else if (c === '"') {
      const e = skip(raw, i);
      if (raw.slice(i, e) === '"$@"' && !sh.args.length) { i = e; continue; }
      cur().has = true;
      for (i++; i < e - 1;) { if (raw[i] === '\\' && '$`"\\'.includes(raw[i + 1] ?? '')) { add(raw[i + 1]!, true); i += 2; } else if (raw[i] === '$') i = dollar(i, true); else if (raw[i] === '`') { const k = skip(raw, i); add(capture(sh, raw.slice(i + 1, k - 1), errSink), true); i = k; } else add(raw[i++]!, true); }
      i = e;
    } else if (c === '$') i = dollar(i, false);
    else if (c === '~' && i === 0 && (raw.length === 1 || raw[1] === '/')) { add(sh.w.home, true); i++; }
    else { add(c, false); i++; }
  }
  const kept = list.filter((x) => x.has);
  if (!split) return [kept.map((x) => x.text).join(' ')];
  return kept.flatMap((x) => (/(?<!\\)(?:\\\\)*[*?[]/.test(x.glob) ? files(sh.w, x.glob, x.text) : [x.text]));
}

function files(w: World, glob: string, plain: string): string[] {
  const parts = glob.split('/');
  let found = [glob.startsWith('/') ? '/' : ''];
  for (const [k, part] of parts.entries()) {
    if (!part) continue;
    const re = pattern(`^${part.replace(/\\(.)|([.+^${}()|])|(\*)|(\?)|(\[!)/g, (_, lit: string, sp: string, star: string, one: string, not: string) => (lit ? `\\${lit}` : sp ? `\\${sp}` : star ? '[^/]*' : one ? '[^/]' : not ? '[^' : ''))}$`, '');
    found = found.flatMap((base) => {
      const f = lookup(w, base || '.');
      if ('error' in f || f.node.type !== 'dir' || !re || !can(w, f.node, 4)) return [];
      return Object.entries(f.node.children).filter(([n, x]) => re.test(n) && (!n.startsWith('.') || part.startsWith('.')) && (k === parts.length - 1 || x.type === 'dir')).map(([n]) => `${base}${base && !base.endsWith('/') ? '/' : ''}${n}`).sort((a, b) => (a < b ? -1 : 1));
    });
  }
  return found.length && found[0] !== '' ? found : [plain];
}

/** The tests inside [ ], [[ ]], and test. */
function check(sh: Shell, a: string[], double: boolean): boolean {
  const w = sh.w;
  const node = (p: string) => { const f = lookup(w, p); return 'node' in f ? f.node : null; };
  const cut = (op: string) => a.indexOf(op);
  for (const [op, name] of double ? [['||', 'or'], ['&&', 'and']] as const : [['-o', 'or'], ['-a', 'and']] as const) { const k = cut(op); if (k > 0) { const [l, r] = [a.slice(0, k), a.slice(k + 1)]; return name === 'or' ? check(sh, l, double) || check(sh, r, double) : check(sh, l, double) && check(sh, r, double); } }
  if (a[0] === '!' && a.length > 1) return !check(sh, a.slice(1), double);
  if (a.length <= 1) return Boolean(a[0]);
  if (a.length === 2) {
    const [op, x] = a as [string, string];
    const n = node(x);
    switch (op) {
      case '-z': return x === ''; case '-n': return x !== ''; case '-e': return n !== null; case '-f': return n?.type === 'file'; case '-d': return n?.type === 'dir';
      case '-r': return n !== null && can(w, n, 4); case '-w': return n !== null && can(w, n, 2); case '-x': return n !== null && can(w, n, 1);
      case '-s': return n !== null && (n.type === 'dir' || n.content.length > 0 || Boolean(n.size));
      default: throw new BashError(`${op}: unary operator expected`);
    }
  }
  const [x, op, y] = a as [string, string, string];
  if (a.length > 3) throw new BashError('[: too many arguments. Put variables in double quotes.');
  if (/^-(eq|ne|lt|le|gt|ge)$/.test(op)) { const num = (v: string) => { if (double) return math(sh, v); if (!/^\s*-?\d+\s*$/.test(v)) throw new BashError(`[: ${v}: integer expression expected`); return Number(v); }; const [p, q] = [num(x), num(y)]; return { '-eq': p === q, '-ne': p !== q, '-lt': p < q, '-le': p <= q, '-gt': p > q, '-ge': p >= q }[op as '-eq']; }
  if (op === '=' || op === '==') return double ? globRe(y)!.test(x) : x === y;
  if (op === '!=') return !(double ? globRe(y)!.test(x) : x === y);
  if (op === '=~' && double) { const re = pattern(y, ''); if (!re) throw new BashError(`[[: cannot read the pattern ${y}`); return re.test(x); }
  if (op === '<' || op === '\\<') return x < y;
  if (op === '>' || op === '\\>') return x > y;
  throw new BashError(`${op}: binary operator expected`);
}

/** Commands that the shell carries out itself, because they change the shell. */
const builtins: Record<string, (sh: Shell, a: string[], io: Io) => number> = {
  ':': () => 0, true: () => 0, false: () => 1, trap: () => 0, sleep: () => 0, shopt: () => 0, wait: () => 0,
  exit: (sh, a) => { throw new Exit(a[0] === undefined ? sh.last : Number(a[0]) & 255); },
  return: (sh, a) => { throw new Jump('return', a[0] === undefined ? sh.last : Number(a[0])); },
  break: () => { throw new Jump('break'); }, continue: () => { throw new Jump('continue'); },
  shift: (sh, a) => { sh.args = sh.args.slice(Number(a[0] ?? 1)); return 0; },
  unset: (sh, a) => { for (const n of a) { sh.vars.delete(n); sh.fns.delete(n); } return 0; },
  test: (sh, a) => Number(!check(sh, a, false)),
  '[': (sh, a) => { if (a.at(-1) !== ']') throw new BashError("[: missing `]'"); return Number(!check(sh, a.slice(0, -1), false)); },
  let: (sh, a) => Number(math(sh, a.at(-1) ?? '0') === 0),
  set: (sh, a) => { for (let i = 0; i < a.length; i++) { const x = a[i]!; if (x === '--') { sh.args = a.slice(i + 1); break; } const on = x.startsWith('-'); if (/^[-+]\w+$/.test(x)) for (const f of x.slice(1)) { const name = f === 'o' ? a[++i]! : f; const key = { errexit: 'e', nounset: 'u' }[name] ?? name; if (on) sh.flags.add(key); else sh.flags.delete(key); } } return 0; },
  read: (sh, a, io) => {
    const names = a.filter((x, k) => !x.startsWith('-') && a[k - 1] !== '-p');
    if (!io.inp || io.inp.text === '') return 1;
    const e = io.inp.text.indexOf('\n');
    let line = e < 0 ? io.inp.text : io.inp.text.slice(0, e);
    io.inp.text = e < 0 ? '' : io.inp.text.slice(e + 1);
    const apart = sh.vars.get('IFS');
    if (!names.length) { sh.vars.set('REPLY', line); return 0; }
    if (apart === undefined) line = line.trim();
    const parts = apart === '' ? [line] : line.split(apart === undefined ? /[ \t]+/ : new RegExp(`[${apart.replace(/[\]\\^-]/g, '\\$&')}]`));
    names.forEach((n, k) => { if (k < names.length - 1) sh.vars.set(n, parts[k] ?? ''); else { let rest = line; if (apart !== '') for (let j = 0; j < k; j++) rest = rest.slice((parts[j] ?? '').length).replace(apart === undefined ? /^[ \t]+/ : /^./, ''); sh.vars.set(n, rest); } });
    return e < 0 && line === '' ? 1 : 0;
  },
};
for (const name of ['export', 'readonly', 'local', 'declare', 'typeset']) builtins[name] = (sh, a) => { for (const x of a.filter((y) => !y.startsWith('-'))) { const m = /^(\w+)=(.*)$/s.exec(x); if (m) sh.vars.set(m[1]!, m[2]!); else if (name === 'local') sh.vars.set(x, ''); } return 0; };

export const isBuiltin = (name: string): boolean => Object.hasOwn(builtins, name);
const PATH = ['/usr/local/sbin', '/usr/local/bin', '/usr/sbin', '/usr/bin', '/sbin', '/bin'];
export const onPath = (w: World, name: string): string | null => { for (const p of PATH) { const f = lookup(w, `${p}/${name}`); if ('node' in f && f.node.type === 'file' && can(w, f.node, 1)) return `${p}/${name}`; } return null; };

function script(sh: Shell, path: string, args: string[], io: Io, need: 'run' | 'read'): number {
  const say = (m: string, code: number) => { io.err(`bash: ${path}: ${m}\n`); return code; };
  const f = lookup(sh.w, path);
  if ('error' in f) return say(f.error, f.error.startsWith('No') ? 127 : 126);
  if (f.node.type === 'dir') return say('Is a directory', 126);
  if (!can(sh.w, f.node, 4) || (need === 'run' && !can(sh.w, f.node, 1))) return say('Permission denied', 126);
  const first = f.node.content.split('\n')[0]!;
  if (f.node.content.startsWith('\u007fELF')) return say('this practice shell can only run shell scripts, not compiled programs', 126);
  if (first.startsWith('#!') && !/\b(ba|da)?sh\b/.test(first)) return say(`this practice shell can only run shell scripts, not ${first.slice(2)}`, 126);
  const inner: Shell = { ...newShell(sh.w, sh.commands), name: path, args, steps: sh.steps, inScript: true };
  const cwd = sh.w.cwd;
  try { return runTop(inner, f.node.content, io); } finally { sh.steps = inner.steps; sh.w.cwd = cwd; }
}

/** Runs a whole text, and turns every way of stopping into an exit code. */
export function runTop(sh: Shell, text: string, io: Io): number {
  try { return run(sh, parse(text), io); } catch (e) {
    if (e instanceof Exit) return e.code;
    if (e instanceof Jump) return e.code;
    if (e instanceof BashError) { io.err(`${sh.inScript ? `${sh.name}: ` : 'bash: '}${e.message}\n`); return /syntax|not closed/.test(e.message) ? 2 : 1; }
    throw e;
  }
}

function launch(sh: Shell, argv: string[], io: Io): number {
  const [name = '', ...args] = argv;
  const fn = sh.fns.get(name);
  if (fn) { const old = sh.args; sh.args = args; try { return run(sh, fn, io); } catch (e) { if (e instanceof Jump && e.kind === 'return') return e.code; throw e; } finally { sh.args = old; } }
  if (isBuiltin(name)) return builtins[name]!(sh, args, io);
  const emit = (r: Result) => { if (r.err) io.err(`${r.err}\n`); if (r.out !== '' || r.blank) io.out(r.out + (r.bare ? '' : '\n')); if (r.late) io.err(`${r.late}\n`); if (r.clear) sh.clear = true; return r.code; };
  if (name === 'bash' || name === 'sh') { if (args[0] === '-n' && args[1]) { const f = lookup(sh.w, args[1]); if ('node' in f && f.node.type === 'file') parse(f.node.content); return 0; } if (args[0] === '-c') return runTop({ ...newShell(sh.w, sh.commands), args: args.slice(2), inScript: true }, args[1] ?? '', io); return args[0] ? script(sh, args[0], args.slice(1), io, 'read') : emit(bad('bash: name a script, such as bash check.sh')); }
  if (name === 'source' || name === '.') { const f = lookup(sh.w, args[0] ?? ''); return 'node' in f && f.node.type === 'file' && can(sh.w, f.node, 4) ? run(sh, parse(f.node.content), io) : emit(bad(`bash: ${args[0] ?? ''}: No such file or directory`)); }
  if (name === 'sudo') return sudo(sh, args, io, emit);
  if (name === 'which' || name === 'command' || name === 'type') {
    const all = args.filter((x) => !x.startsWith('-'));
    if (name === 'command' && !args[0]?.startsWith('-')) return launch(sh, args, io);
    let code = 0;
    for (const n of all) { const p = onPath(sh.w, n) ?? (Object.hasOwn(sh.commands, n) ? `/usr/bin/${n}` : null); const own = isBuiltin(n) || n === 'cd' || n === 'type'; if (name === 'type' ? own || p : p && !(own && !onPath(sh.w, n) && name === 'which')) io.out(name === 'type' ? `${n} is ${own ? 'a shell builtin' : p}\n` : `${p}\n`); else { code = 1; if (name === 'type') io.err(`bash: type: ${n}: not found\n`); } }
    return code;
  }
  if (name === 'env' || name === 'printenv') { for (const n of ['HOME', 'HOSTNAME', 'LOGNAME', 'PATH', 'PWD', 'SHELL', 'USER']) io.out(`${n}=${variable(sh, n)}\n`); return 0; }
  const cmd = Object.hasOwn(sh.commands, name) ? sh.commands[name] : undefined;
  if (cmd) return emit(cmd.run(args, sh.w, io.inp ? io.inp.text : null));
  if (name.includes('/')) return script(sh, name, args, io, 'run');
  const p = onPath(sh.w, name);
  if (p) return script(sh, p, args, io, 'run');
  io.err(sh.inScript ? `${sh.name}: ${name}: command not found\n` : `${name}: command not found. Type help to see what works here.\n`);
  return 127;
}

function sudo(sh: Shell, args: string[], io: Io, emit: (r: Result) => number): number {
  const w = sh.w;
  if (!args.length) return emit(bad('usage: sudo COMMAND'));
  if (!w.sudo && w.user !== 'root') return emit(bad(`${w.user} is not in the sudoers file.`));
  if (args[0] === '-l') { io.out(`User ${w.user} may run the following commands on ${w.host}:\n    (ALL : ALL) ALL\n`); return 0; }
  if (args[0] === '-i' || args[0] === '-s' || args[0] === 'su') return emit(bad('sudo: this practice shell has no permanent administrator mode. Put sudo in front of each command. It is the safer habit as well.'));
  let to = 'root';
  if (args[0] === '-u') { to = args[1] ?? ''; args = args.slice(2); }
  const log = lookup({ ...w, user: 'root' }, '/var/log/auth.log');
  const [, mon, day, time] = w.date.split(/\s+/);
  if ('node' in log && log.node.type === 'file' && w.user !== 'root') log.node.content += `${mon} ${day!.padStart(2)} ${time} ${w.host} sudo:  ${w.user} : TTY=pts/0 ; PWD=${w.cwd} ; USER=${to} ; COMMAND=${args.join(' ')}\n`;
  const { user, uid, groups } = w;
  Object.assign(w, to === 'root' ? { user: 'root', uid: 0, groups: ['root'] } : { user: to, uid: 1, groups: [to] });
  try { return launch(sh, args, io); } finally { Object.assign(w, { user, uid, groups }); }
}

function withRedirs(sh: Shell, node: Node, io: Io, go: (io: Io) => number): number {
  if (!node.redirs) return go(io);
  const next: Io = { ...io };
  const later: (() => Result)[] = [];
  const open = (path: string, more: boolean): Io['out'] | null => {
    if (path === '/dev/null') return () => {};
    const start = write(sh.w, path, (o) => (more ? (o ?? '') : ''), 'bash');
    if (start.code) { io.err(`${start.err}\n`); return null; }
    let text = '';
    later.push(() => write(sh.w, path, (o) => (o ?? '') + text, 'bash'));
    return (t) => { text += t; };
  };
  for (const r of node.redirs) {
    if ('join' in r) { if (r.join === 1) next.err = next.out; else next.out = next.err; continue; }
    if (r.fd === 0) { const p = words(sh, r.from)[0] ?? ''; if (p === '/dev/null') { next.inp = { text: '' }; continue; } const f = lookup(sh.w, p); if ('error' in f || f.node.type === 'dir' || !can(sh.w, f.node, 4)) { io.err(`bash: ${p}: ${'error' in f ? f.error : f.node.type === 'dir' ? 'Is a directory' : 'Permission denied'}\n`); return 1; } next.inp = { text: f.node.content }; continue; }
    const sink = open(words(sh, r.to)[0] ?? '', r.more);
    if (!sink) return 1;
    if (r.fd !== 2) next.out = sink;
    if (r.fd !== 1) next.err = sink;
  }
  try { return go(next); } finally { for (const f of later) f(); }
}

function run(sh: Shell, node: Node, io: Io): number {
  if (++sh.steps > LIMIT) throw new BashError('Stopped after too many steps. Look for a loop that never ends.');
  const quiet = { ...io, cond: true };
  /** With set -e, a failing command ends the script, except where its result is being tested. */
  const strict = (code: number) => { sh.last = code; if (code && !io.cond && sh.flags.has('e')) throw new Exit(code); return code; };
  switch (node.t) {
    case 'seq': { let code = 0; for (const n of node.list) code = run(sh, n, io); return node.list.length ? (sh.last = code) : 0; }
    case 'and': { const a = run(sh, node.a, quiet); return a === 0 ? run(sh, node.b, io) : (sh.last = a); }
    case 'or': { const a = run(sh, node.a, quiet); return a !== 0 ? run(sh, node.b, io) : (sh.last = a); }
    case 'not': return (sh.last = Number(run(sh, node.a, quiet) === 0));
    case 'group': return withRedirs(sh, node, io, (x) => {
      if (!node.apart) return run(sh, node.body, x);
      const inner: Shell = { ...sh, vars: new Map(sh.vars), flags: new Set(sh.flags) };
      const cwd = sh.w.cwd;
      let code: number;
      try { code = run(inner, node.body, x); } catch (e) { if (!(e instanceof Exit)) throw e; code = e.code; }
      sh.w.cwd = cwd;
      sh.steps = inner.steps;
      return strict(code);
    });
    case 'fn': sh.fns.set(node.name, node.body); return (sh.last = 0);
    case 'math': return strict(Number(math(sh, node.text) === 0));
    case 'cond': return strict(Number(!check(sh, node.words.map((x, k) => (['&&', '||', '<', '>', '!'].includes(x) ? x : node.words[k - 1] === '=~' ? words(sh, x.replace(/\\(?=[.$+*?()[\]{}|^\\])/g, '\\\\'), false)[0]! : words(sh, x, false)[0] ?? '')), true)));
    case 'pipe': {
      let inp = io.inp;
      const codes: number[] = [];
      node.parts.forEach((p, k) => {
        const end = k === node.parts.length - 1;
        let text = '';
        // Each part of a pipe is a copy of the shell, as in Bash: variables set inside are lost.
        const part: Shell = { ...sh, vars: new Map(sh.vars), flags: new Set(sh.flags) };
        const cwd = sh.w.cwd;
        try { codes.push(run(part, p, { inp, out: end ? io.out : (t) => { text += t; }, err: io.err, cond: true })); } catch (e) { if (e instanceof Exit) codes.push(e.code); else throw e; }
        sh.w.cwd = cwd; sh.steps = part.steps; if (part.clear) sh.clear = true; sh.first ??= part.first;
        inp = { text };
      });
      return strict(sh.flags.has('pipefail') ? (codes.filter(Boolean).at(-1) ?? 0) : codes.at(-1)!);
    }
    case 'if': return withRedirs(sh, node, io, (x) => { for (const [c, b] of node.tests) if (run(sh, c, { ...x, cond: true }) === 0) return run(sh, b, x); return node.other ? run(sh, node.other, x) : (sh.last = 0); });
    case 'for': case 'while': return withRedirs(sh, node, io, (x) => {
      let code = 0;
      const body = () => { try { code = run(sh, node.body, x); } catch (e) { if (e instanceof Jump && e.kind === 'continue') return true; if (e instanceof Jump && e.kind === 'break') return false; throw e; } return true; };
      if (node.t === 'for') { for (const v of node.words.flatMap((r) => words(sh, r))) { sh.vars.set(node.name, v); if (!body()) break; } } else while ((run(sh, node.cond, { ...x, cond: true }) === 0) !== node.until) if (!body()) break;
      return (sh.last = code);
    });
    case 'cmd': {
      const before = errSink;
      errSink = io.err;
      try {
        const argv = node.words.flatMap((r) => words(sh, r));
        if (!argv.length) { let code = 0; for (const [n, r] of node.assigns) { sh.last = 0; sh.vars.set(n, words(sh, r, false)[0] ?? ''); code = sh.last; } return strict(withRedirs(sh, node, io, () => code)); }
        sh.first ??= argv;
        const old = node.assigns.map(([n]) => [n, sh.vars.get(n)] as const);
        for (const [n, r] of node.assigns) sh.vars.set(n, words(sh, r, false)[0] ?? '');
        const code = withRedirs(sh, node, io, (x) => { try { return launch(sh, argv, x); } catch (e) { if (e instanceof BashError && /^(\[|test|-|\S+: (unary|binary))/.test(e.message)) { x.err(`${sh.inScript ? sh.name : 'bash'}: line ${node.line}: ${e.message}\n`); return 2; } throw e; } });
        for (const [n, v] of old) if (v === undefined) sh.vars.delete(n); else sh.vars.set(n, v);
        return strict(code);
      } finally { errSink = before; }
    }
  }
}

/** Entries for `help`, so that learners can find the words the shell handles itself. */
const note = (group: string, help: string): Cmd => ({ group, help, run: () => ({ out: '', code: 0 }) });
export const shellWords: Record<string, Cmd> = {
  sudo: note('users', 'Run one command as the administrator'), bash: note('scripts', 'Run a script: bash check.sh'), which: note('system', 'Show where a command lives'), type: note('system', 'Say what kind of command something is'), env: note('system', "Show the shell's settings"),
  export: note('scripts', 'Set a variable for later commands'), read: note('scripts', 'Read one line into a variable'), test: note('scripts', 'Check something, usually written as [ ]'), source: note('scripts', 'Run a script inside this shell'), exit: note('scripts', 'Leave a script with a number: 0 means it went well'),
};
export { needRoot };
