import { type Column, type ColumnType, KqlError, type Result, type Tables, type Value } from './types.ts';

/**
 * A working part of the Kusto Query Language, enough for everyday triage:
 * where, project, project-away, extend, summarize, sort, top, take, distinct, count.
 * Spans of time are held as milliseconds.
 */
type Tok = { t: 'id' | 'num' | 'str' | 'span' | 'op'; v: string; at: number };
const unit: Record<string, number> = { d: 86_400_000, h: 3_600_000, m: 60_000, s: 1000, ms: 1 };
const tokenRe = /\s+|\/\/[^\n]*|(@?"(?:[^"\\\n]|\\.)*"|@?'(?:[^'\\\n]|\\.)*')|(\d+(?:\.\d+)?)(ms|[dhms])(?![\w])|(\d+(?:\.\d+)?)|(!?[A-Za-z_][\w]*~?)|(\.\.|==|!=|=~|!~|<=|>=|[|(),=<>+\-*/%[\]:])/y;

function lex(text: string): Tok[] {
  const out: Tok[] = [];
  tokenRe.lastIndex = 0;
  while (tokenRe.lastIndex < text.length) {
    const at = tokenRe.lastIndex;
    const m = tokenRe.exec(text);
    if (!m) {
      const quote = /["']/.test(text[at]!);
      throw new KqlError(quote ? 'A piece of text is missing its closing quote.' : `I cannot read "${text.slice(at, at + 12).split('\n')[0]}".`);
    }
    if (m[1]) out.push({ t: 'str', v: m[1].startsWith('@') ? m[1].slice(2, -1) : m[1].slice(1, -1).replace(/\\(.)/g, (_, c: string) => ({ n: '\n', t: '\t' })[c] ?? c), at });
    else if (m[2]) out.push({ t: 'span', v: String(Number(m[2]) * unit[m[3]!]!), at });
    else if (m[4]) out.push({ t: 'num', v: m[4], at });
    else if (m[5]) out.push({ t: 'id', v: m[5], at });
    else if (m[6]) out.push({ t: 'op', v: m[6], at });
  }
  return out;
}

type Row = Record<string, Value>;
type Expr = { eval: (row: Row) => Value; type: ColumnType; name?: string };
type Agg = { name: string; type: ColumnType; run: (rows: Row[]) => Value };

const operators = ['where', 'filter', 'project', 'project-away', 'extend', 'summarize', 'sort', 'order', 'top', 'take', 'limit', 'distinct', 'count'];
const aggregates = ['count', 'countif', 'dcount', 'sum', 'avg', 'min', 'max', 'make_set', 'make_list'];

const num = (v: Value): number | null => (v === null ? null : v instanceof Date ? v.getTime() : typeof v === 'boolean' ? Number(v) : typeof v === 'number' ? v : v === '' || Array.isArray(v) ? null : Number.isNaN(Number(v)) ? null : Number(v));
const str = (v: Value): string => (v === null ? '' : v instanceof Date ? v.toISOString() : Array.isArray(v) ? JSON.stringify(v) : String(v));
const key = (v: Value): string => (v instanceof Date ? `d${v.getTime()}` : `${typeof v}:${str(v)}`);
export const compare = (a: Value, b: Value): number => {
  if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1;
  if (typeof a === 'string' && typeof b === 'string') return a < b ? -1 : a > b ? 1 : 0;
  return (num(a) ?? 0) - (num(b) ?? 0);
};

function near(word: string, options: string[]): string {
  const same = options.find((o) => o.toLowerCase() === word.toLowerCase());
  if (same) return ` Did you mean ${same}? KQL cares about capital letters.`;
  const distance = (a: string, b: string) => {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) row = row.reduce<number[]>((r, _, j) => [...r, j ? Math.min(r[j - 1]! + 1, row[j]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)) : i], []);
    return row[b.length]!;
  };
  const best = options.map((o) => [distance(word.toLowerCase(), o.toLowerCase()), o] as const).sort((a, b) => a[0] - b[0])[0];
  return best && best[0] <= Math.max(2, word.length / 3) ? ` Did you mean ${best[1]}?` : '';
}

export function runKql(text: string, data: Tables): Result {
  const toks = lex(text);
  let i = 0;
  const peek = () => toks[i];
  const isOp = (v: string) => toks[i]?.t === 'op' && toks[i]!.v === v;
  const isWord = (v: string) => toks[i]?.t === 'id' && toks[i]!.v.toLowerCase() === v;
  const eat = (v: string) => (isOp(v) || isWord(v) ? (i++, true) : false);
  const need = (v: string, why: string) => { if (!eat(v)) throw new KqlError(`${why} I found ${peek() ? `"${peek()!.v}"` : 'the end of the query'}.`); };
  const word = (what: string) => {
    const t = toks[i];
    if (t?.t !== 'id') throw new KqlError(`I expected ${what} but found ${t ? `"${t.v}"` : 'the end of the query'}.`);
    i++;
    return t.v;
  };

  if (!toks.length) throw new KqlError('Start with the name of a table.');
  const tableName = word('the name of a table');
  const table = data.tables[tableName];
  if (!table) throw new KqlError(`There is no table called ${tableName}.${near(tableName, Object.keys(data.tables))}`);
  let columns: Column[] = table.columns.map(({ name, type }) => ({ name, type }));
  let rows: Row[] = table.rows.map((r) => Object.fromEntries(columns.map((c, k) => [c.name, r[k] ?? null])));

  const column = (name: string): Column => {
    const c = columns.find((x) => x.name === name);
    if (!c) throw new KqlError(`There is no column called ${name} at this step.${near(name, columns.map((x) => x.name))}`);
    return c;
  };

  // Expressions ----------------------------------------------------------------
  const expr = (): Expr => {
    let left = conj();
    while (eat('or')) { const a = left, b = conj(); left = { type: 'bool', eval: (r) => a.eval(r) === true || b.eval(r) === true }; }
    return left;
  };
  const conj = (): Expr => {
    let left = test();
    while (eat('and')) { const a = left, b = test(); left = { type: 'bool', eval: (r) => a.eval(r) === true && b.eval(r) === true }; }
    return left;
  };
  const listOf = (): Expr[] => {
    need('(', 'A list goes in brackets, like ("a", "b").');
    const items: Expr[] = [];
    do items.push(sum()); while (eat(','));
    need(')', 'Close the list with a bracket.');
    return items;
  };
  const hasTerm = (hay: string, needle: string) => new RegExp(`(^|[^a-z0-9])${needle.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(hay.toLowerCase());
  const textTests: Record<string, (a: string, b: string) => boolean> = {
    contains: (a, b) => a.toLowerCase().includes(b.toLowerCase()), contains_cs: (a, b) => a.includes(b), has: hasTerm,
    startswith: (a, b) => a.toLowerCase().startsWith(b.toLowerCase()), endswith: (a, b) => a.toLowerCase().endsWith(b.toLowerCase()),
  };
  const test = (): Expr => {
    const a = sum();
    const t = toks[i];
    if (!t) return a;
    const bool = (f: (r: Row) => boolean): Expr => ({ type: 'bool', eval: f });
    if (t.t === 'op' && ['==', '!=', '<', '>', '<=', '>=', '=~', '!~'].includes(t.v)) {
      i++;
      const b = sum();
      if (t.v === '=~' || t.v === '!~') return bool((r) => (str(a.eval(r)).toLowerCase() === str(b.eval(r)).toLowerCase()) === (t.v === '=~'));
      if (a.type === 'datetime' && b.type === 'string') throw new KqlError('Compare a time with datetime(2027-01-14 08:00) or ago(1h), not with plain text.');
      return bool((r) => {
        const c = compare(a.eval(r), b.eval(r));
        return t.v === '==' ? c === 0 : t.v === '!=' ? c !== 0 : t.v === '<' ? c < 0 : t.v === '>' ? c > 0 : t.v === '<=' ? c <= 0 : c >= 0;
      });
    }
    if (isOp('=')) throw new KqlError('To compare two values, use two equals signs: ==');
    if (t.t !== 'id') return a;
    const negative = t.v.startsWith('!');
    const name = (negative ? t.v.slice(1) : t.v).toLowerCase();
    if (name in textTests) { i++; const b = sum(); return bool((r) => textTests[name]!(str(a.eval(r)), str(b.eval(r))) !== negative); }
    if (name === 'in' || name === 'in~') {
      i++;
      const list = listOf();
      const fold = (s: string) => (name === 'in~' ? s.toLowerCase() : s);
      return bool((r) => list.some((x) => (typeof x.eval(r) === 'string' ? fold(str(x.eval(r))) === fold(str(a.eval(r))) : compare(x.eval(r), a.eval(r)) === 0)) !== negative);
    }
    if (name === 'has_any') { i++; const list = listOf(); return bool((r) => list.some((x) => hasTerm(str(a.eval(r)), str(x.eval(r))))); }
    if (name === 'matches') { i++; need('regex', 'Write "matches regex".'); const b = sum(); return bool((r) => new RegExp(str(b.eval(r))).test(str(a.eval(r)))); }
    if (name === 'between') {
      i++;
      need('(', 'Write between (start .. end).');
      const lo = sum();
      need('..', 'Put two dots between the start and the end.');
      const hi = sum();
      need(')', 'Close the bracket after between.');
      return bool((r) => (compare(a.eval(r), lo.eval(r)) >= 0 && compare(a.eval(r), hi.eval(r)) <= 0) !== negative);
    }
    return a;
  };
  const sum = (): Expr => {
    let left = product();
    while (isOp('+') || isOp('-')) {
      const plus = toks[i++]!.v === '+';
      const a = left, b = product();
      const type: ColumnType = a.type === 'datetime' ? (b.type === 'datetime' ? 'timespan' : 'datetime') : a.type;
      left = { type, eval: (r) => { const x = num(a.eval(r)), y = num(b.eval(r)); if (x === null || y === null) return null; const v = plus ? x + y : x - y; return type === 'datetime' ? new Date(v) : v; } };
    }
    return left;
  };
  const product = (): Expr => {
    let left = atom();
    while (isOp('*') || isOp('/') || isOp('%')) {
      const op = toks[i++]!.v;
      const a = left, b = atom();
      left = { type: op === '/' && (a.type === 'real' || b.type === 'real') ? 'real' : a.type, eval: (r) => { const x = num(a.eval(r)), y = num(b.eval(r)); if (x === null || y === null || (op !== '*' && y === 0)) return null; if (op === '*') return x * y; if (op === '%') return x % y; return a.type === 'long' && b.type === 'long' ? Math.trunc(x / y) : x / y; } };
    }
    return left;
  };
  const atom = (): Expr => {
    const t = toks[i++];
    if (!t) throw new KqlError('The query stops too early. Something is missing at the end.');
    if (t.t === 'str') return { type: 'string', eval: () => t.v };
    if (t.t === 'num') return { type: t.v.includes('.') ? 'real' : 'long', eval: () => Number(t.v) };
    if (t.t === 'span') return { type: 'timespan', eval: () => Number(t.v) };
    if (t.t === 'op' && t.v === '-') { const a = atom(); return { type: a.type, eval: (r) => -(num(a.eval(r)) ?? 0) }; }
    if (t.t === 'op' && t.v === '(') { const e = expr(); need(')', 'A bracket is not closed.'); return e; }
    if (t.t !== 'id') throw new KqlError(`I did not expect "${t.v}" here.`);
    if (t.v === 'true' || t.v === 'false') return { type: 'bool', eval: () => t.v === 'true' };
    if (isOp('(')) return call(t.v);
    if (operators.includes(t.v) && !columns.some((c) => c.name === t.v)) throw new KqlError(`Put a | before ${t.v}.`);
    const c = column(t.v);
    return { type: c.type, name: c.name, eval: (r) => r[c.name] ?? null };
  };
  const call = (name: string): Expr => {
    need('(', '');
    if (name === 'datetime') {
      let raw = '';
      const from = peek()?.at ?? 0;
      while (i < toks.length && !isOp(')')) i++;
      raw = text.slice(from, toks[i]?.at ?? text.length).trim().replace(/^["']|["']$/g, '');
      need(')', 'Close datetime with a bracket.');
      const iso = raw.replace(' ', 'T');
      const time = new Date(/T/.test(iso) ? (/(Z|[+-]\d\d:\d\d)$/.test(iso) ? iso : `${iso}Z`) : `${iso}T00:00:00Z`);
      if (Number.isNaN(time.getTime())) throw new KqlError(`datetime(${raw}) is not a date I can read. Try datetime(2027-01-14 08:00).`);
      return { type: 'datetime', eval: () => time };
    }
    if (aggregates.includes(name) && name !== 'min' && name !== 'max') throw new KqlError(`${name}() only works after summarize.`);
    const args: Expr[] = [];
    if (!isOp(')')) do args.push(expr()); while (eat(','));
    need(')', `Close ${name} with a bracket.`);
    const a = args[0], b = args[1], c = args[2];
    const want = (n: number) => { if (args.length !== n) throw new KqlError(`${name}() needs ${n} value${n === 1 ? '' : 's'}.`); };
    const one = (type: ColumnType, f: (v: Value) => Value): Expr => { want(1); return { type, eval: (r) => f(a!.eval(r)) }; };
    switch (name) {
      case 'ago': want(1); return { type: 'datetime', eval: (r) => new Date(data.now - (num(a!.eval(r)) ?? 0)) };
      case 'now': return { type: 'datetime', eval: () => new Date(data.now) };
      case 'not': return one('bool', (v) => v !== true);
      case 'isempty': return one('bool', (v) => v === null || v === '');
      case 'isnotempty': return one('bool', (v) => v !== null && v !== '');
      case 'tolower': return one('string', (v) => str(v).toLowerCase());
      case 'toupper': return one('string', (v) => str(v).toUpperCase());
      case 'tostring': return one('string', str);
      case 'toint': case 'tolong': return one('long', (v) => { const n = num(v); return n === null ? null : Math.trunc(n); });
      case 'strlen': return one('long', (v) => str(v).length);
      case 'hourofday': return one('long', (v) => (v instanceof Date ? v.getUTCHours() : null));
      case 'startofday': return one('datetime', (v) => (v instanceof Date ? new Date(Math.floor(v.getTime() / unit.d!) * unit.d!) : null));
      case 'strcat': return { type: 'string', eval: (r) => args.map((x) => str(x.eval(r))).join('') };
      case 'iff': case 'iif': want(3); return { type: b!.type, eval: (r) => (a!.eval(r) === true ? b!.eval(r) : c!.eval(r)) };
      case 'bin': want(2); return { type: a!.type, ...(a!.name ? { name: a!.name } : {}), eval: (r) => { const x = num(a!.eval(r)), y = num(b!.eval(r)); if (x === null || !y) return null; const v = Math.floor(x / y) * y; return a!.type === 'datetime' ? new Date(v) : v; } };
      default: throw new KqlError(`I do not know the function ${name}().${near(name, ['ago', 'now', 'bin', 'isempty', 'isnotempty', 'tolower', 'strcat', 'datetime', ...aggregates])}`);
    }
  };

  const named = (): string | null => (toks[i]?.t === 'id' && toks[i + 1]?.t === 'op' && toks[i + 1]!.v === '=' ? ((i += 2), toks[i - 2]!.v) : null);

  const aggregate = (): Agg => {
    const given = named();
    const fn = word('a count or sum, such as count()');
    if (!aggregates.includes(fn)) throw new KqlError(`After summarize I need something like count() or dcount(User).${near(fn, aggregates)}`);
    need('(', `Write ${fn}().`);
    const arg = isOp(')') ? null : expr();
    need(')', `Close ${fn} with a bracket.`);
    if (fn !== 'count' && !arg) throw new KqlError(`${fn}() needs a column inside the brackets.`);
    const label = given ?? (fn === 'count' || fn === 'countif' ? `${fn}_` : `${fn === 'make_set' ? 'set' : fn === 'make_list' ? 'list' : fn}_${arg!.name ?? ''}`);
    const values = (rs: Row[]) => rs.map((r) => arg!.eval(r)).filter((v) => v !== null && v !== '');
    const distinct = (vs: Value[]) => [...new Map(vs.map((v) => [key(v), v])).values()];
    const total = (rs: Row[]) => values(rs).reduce<number>((n, v) => n + (num(v) ?? 0), 0);
    const kinds: Record<string, [ColumnType, (rs: Row[]) => Value]> = {
      count: ['long', (rs) => rs.length], countif: ['long', (rs) => rs.filter((r) => arg!.eval(r) === true).length],
      dcount: ['long', (rs) => distinct(values(rs)).length], sum: [arg?.type ?? 'long', total],
      avg: ['real', (rs) => (values(rs).length ? total(rs) / values(rs).length : null)],
      min: [arg?.type ?? 'long', (rs) => values(rs).sort(compare)[0] ?? null], max: [arg?.type ?? 'long', (rs) => values(rs).sort(compare).at(-1) ?? null],
      make_set: ['dynamic', (rs) => distinct(values(rs))], make_list: ['dynamic', values],
    };
    const [type, run] = kinds[fn]!;
    return { name: label, type, run };
  };

  const sortKeys = () => {
    const keys: { e: Expr; down: boolean }[] = [];
    do { const e = expr(); keys.push({ e, down: eat('asc') ? false : (eat('desc'), true) }); } while (eat(','));
    return (a: Row, b: Row) => { for (const { e, down } of keys) { const c = compare(e.eval(a), e.eval(b)); if (c) return down ? -c : c; } return 0; };
  };
  const whole = (op: string) => {
    const t = toks[i++];
    if (t?.t !== 'num' || t.v.includes('.')) throw new KqlError(`${op} needs a whole number, such as ${op} 10.`);
    return Number(t.v);
  };
  const boolOnly = (e: Expr) => { if (e.type !== 'bool') throw new KqlError('where needs a test that is true or false, such as Result == "failure".'); return e; };

  // Steps ----------------------------------------------------------------------
  while (i < toks.length) {
    need('|', 'Each step starts with a | sign.');
    let op = word('a step such as where or summarize').toLowerCase();
    if (op === 'project' && isOp('-')) { i++; op = `project-${word('away')}`; }
    switch (op) {
      case 'where': case 'filter': { const e = boolOnly(expr()); rows = rows.filter((r) => e.eval(r) === true); break; }
      case 'extend': case 'project': {
        const made: { name: string; e: Expr }[] = [];
        do { const name = named(); const e = expr(); made.push({ name: name ?? e.name ?? `Column${made.length + 1}`, e }); } while (eat(','));
        const built = rows.map((r) => Object.fromEntries(made.map(({ name, e }) => [name, e.eval(r)])));
        const fresh = made.map(({ name, e }) => ({ name, type: e.type }));
        if (op === 'project') { rows = built; columns = fresh; }
        else { rows = rows.map((r, k) => ({ ...r, ...built[k] })); columns = [...columns.filter((c) => !fresh.some((f) => f.name === c.name)), ...fresh]; }
        break;
      }
      case 'project-away': { const gone: string[] = []; do gone.push(column(word('a column')).name); while (eat(',')); columns = columns.filter((c) => !gone.includes(c.name)); break; }
      case 'summarize': {
        const aggs: Agg[] = [];
        if (!isWord('by')) do aggs.push(aggregate()); while (eat(','));
        const groups: { name: string; e: Expr }[] = [];
        if (eat('by')) do { const name = named(); const e = expr(); groups.push({ name: name ?? e.name ?? `Column${groups.length + 1}`, e }); } while (eat(','));
        const buckets = new Map<string, Row[]>();
        for (const r of rows) { const k = groups.map((g) => key(g.e.eval(r))).join('\u0001'); const b = buckets.get(k); if (b) b.push(r); else buckets.set(k, [r]); }
        if (!groups.length && !buckets.size) buckets.set('', []);
        rows = [...buckets.values()].map((rs) => ({ ...Object.fromEntries(groups.map((g) => [g.name, g.e.eval(rs[0]!)])), ...Object.fromEntries(aggs.map((a) => [a.name, a.run(rs)])) }));
        columns = [...groups.map((g) => ({ name: g.name, type: g.e.type })), ...aggs.map(({ name, type }) => ({ name, type }))];
        break;
      }
      case 'sort': case 'order': need('by', `Write "${op} by" and then a column.`); rows = [...rows].sort(sortKeys()); break;
      case 'top': { const n = whole('top'); need('by', 'Write "top 10 by" and then a column.'); rows = [...rows].sort(sortKeys()).slice(0, n); break; }
      case 'take': case 'limit': rows = rows.slice(0, whole(op)); break;
      case 'distinct': {
        const keep: string[] = [];
        do keep.push(column(word('a column')).name); while (eat(','));
        rows = [...new Map(rows.map((r) => [keep.map((k) => key(r[k] ?? null)).join('\u0001'), Object.fromEntries(keep.map((k) => [k, r[k] ?? null]))])).values()];
        columns = keep.map(column);
        break;
      }
      case 'count': rows = [{ Count: rows.length }]; columns = [{ name: 'Count', type: 'long' }]; break;
      default: throw new KqlError(`I do not know the step "${op}".${near(op, operators)}`);
    }
  }
  return { columns, rows: rows.map((r) => columns.map((c) => r[c.name] ?? null)) };
}

export function show(value: Value, type: ColumnType): string {
  if (value === null) return '';
  if (value instanceof Date) return value.toISOString().replace('T', ' ').slice(0, 19);
  if (type === 'timespan' && typeof value === 'number') {
    const s = Math.round(value / 1000);
    return `${s >= 86400 ? `${Math.floor(s / 86400)}.` : ''}${[Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((n) => String(n).padStart(2, '0')).join(':')}`;
  }
  if (typeof value === 'number' && !Number.isInteger(value)) return value.toFixed(2);
  return str(value);
}

/** Two results match when they hold the same values. Column names never matter; row order only if asked. */
export function sameResult(a: Result, b: Result, ordered = false): boolean {
  if (a.rows.length !== b.rows.length || a.columns.length !== b.columns.length) return false;
  const line = (r: Value[]) => r.map((v) => (Array.isArray(v) ? v.map(str).sort().join() : str(v))).sort().join('\u0001');
  const [x, y] = [a.rows.map(line), b.rows.map(line)];
  if (!ordered) { x.sort(); y.sort(); }
  return x.every((v, k) => v === y[k]);
}
