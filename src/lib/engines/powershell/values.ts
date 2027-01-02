import { Block, Obj, PsError, Table, type Value, choice } from './types.ts';

/** Looks a name up without finding what every JavaScript object has, such as "constructor". */
export const own = <T>(o: Record<string, T>, key: string): T | undefined => (Object.hasOwn(o, key) ? o[key] : undefined);
const two = (n: number) => String(n).padStart(2, '0');
export const isDate = (v: unknown): v is Date => v instanceof Date;
/** Every clock in the course is written as if the time zone were UTC, so results never depend on the reader's computer. */
export const at = (text: string): Date => new Date(`${text.replace(' ', 'T')}${text.length > 16 ? '' : ':00'}Z`);
export const stamp = (d: Date): string => d.toISOString().slice(0, 19).replace('T', ' ');
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

export function dateFormat(d: Date, f: string): string {
  const h = d.getUTCHours();
  const known: Record<string, string> = {
    yyyy: String(d.getUTCFullYear()), yy: two(d.getUTCFullYear() % 100), MMMM: months[d.getUTCMonth()]!, MMM: months[d.getUTCMonth()]!.slice(0, 3), MM: two(d.getUTCMonth() + 1), M: String(d.getUTCMonth() + 1),
    dddd: days[d.getUTCDay()]!, ddd: days[d.getUTCDay()]!.slice(0, 3), dd: two(d.getUTCDate()), d: String(d.getUTCDate()), HH: two(h), H: String(h), hh: two(h % 12 || 12), h: String(h % 12 || 12), mm: two(d.getUTCMinutes()), ss: two(d.getUTCSeconds()), tt: h < 12 ? 'AM' : 'PM',
  };
  const whole: Record<string, string> = { d: 'M/d/yyyy', D: 'dddd, MMMM d, yyyy', t: 'h:mm tt', T: 'h:mm:ss tt', g: 'M/d/yyyy h:mm tt', G: 'M/d/yyyy h:mm:ss tt', s: 'yyyy-MM-ddTHH:mm:ss', o: 'yyyy-MM-ddTHH:mm:ss.0000000' };
  return (whole[f] ?? f).replace(/yyyy|yy|MMMM|MMM|MM|M|dddd|ddd|dd|d|HH|H|hh|h|mm|ss|tt|'[^']*'/g, (m) => known[m] ?? m.replace(/'/g, ''));
}
/** On the screen, as a computer with US settings shows it. */
export const shown = (d: Date) => dateFormat(d, 'G');

/** A value used as text, for example inside "double quotes". */
export function text(v: Value | undefined): string {
  if (v === null || v === undefined) return '';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (isDate(v)) return dateFormat(v, 'MM/dd/yyyy HH:mm:ss');
  if (Array.isArray(v)) return v.map(text).join(' ');
  if (v instanceof Block) return v.source;
  if (v instanceof Table) return 'System.Collections.Hashtable';
  return v.text ?? (v.type === 'PSCustomObject' ? `@{${Object.entries(v.props).map(([k, x]) => `${k}=${text(x)}`).join('; ')}}` : v.type);
}
export function truthy(v: Value | undefined): boolean {
  if (Array.isArray(v)) return v.length > 1 || (v.length === 1 && truthy(v[0]));
  return v !== null && v !== undefined && v !== false && v !== 0 && v !== '';
}
export const listOf = (v: Value | undefined): Value[] => (v === null || v === undefined ? [] : Array.isArray(v) ? v : [v]);
/** A pipeline with one result gives that result, and not a list of one. */
export const unwrap = (v: Value[]): Value => (v.length === 0 ? null : v.length === 1 ? v[0]! : v);

export function num(v: Value | undefined): number {
  if (typeof v === 'number') return v;
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (v === null || v === undefined || v === '') return 0;
  const t = text(v).trim();
  const n = Number(t);
  if (Number.isNaN(n)) throw new PsError(`Cannot convert value "${t}" to type "System.Int32". Error: "Input string was not in a correct format."`);
  return n;
}
export function toDate(v: Value | undefined): Date {
  if (isDate(v)) return v;
  const t = text(v).trim();
  const iso = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d?):(\d\d)(?::(\d\d))?)?Z?$/.exec(t);
  const us = /^(\d\d?)\/(\d\d?)\/(\d{4})(?:\s+(\d\d?):(\d\d)(?::(\d\d))?\s*(AM|PM)?)?$/i.exec(t);
  const m = iso ? [iso[1], iso[2], iso[3], iso[4], iso[5], iso[6]] : us ? [us[3], us[1], us[2], us[4], us[5], us[6]] : null;
  if (!m) throw new PsError(`Cannot convert value "${t}" to type "System.DateTime". Write dates like '2027-01-26 10:42'.`);
  const n = m.map((x) => Number(x ?? 0));
  if (us?.[7]) n[3] = (n[3]! % 12) + (us[7].toUpperCase() === 'PM' ? 12 : 0);
  return new Date(Date.UTC(n[0]!, n[1]! - 1, n[2]!, n[3]!, n[4]!, n[5]!));
}
export function span(ms: number): Obj {
  const s = Math.trunc(ms / 1000);
  const [d, h, m, x] = [Math.trunc(s / 86400), Math.trunc((s % 86400) / 3600), Math.trunc((s % 3600) / 60), s % 60];
  const a = Math.abs;
  return new Obj('System.TimeSpan', { Days: d, Hours: h, Minutes: m, Seconds: x, Milliseconds: 0, Ticks: ms * 1e4, TotalDays: ms / 864e5, TotalHours: ms / 36e5, TotalMinutes: ms / 6e4, TotalSeconds: ms / 1000, TotalMilliseconds: ms }, `${ms < 0 ? '-' : ''}${d ? `${a(d)}.` : ''}${two(a(h))}:${two(a(m))}:${two(a(x))}`, ms);
}

export const wildcard = (pattern: string): RegExp => new RegExp(`^${pattern.replace(/[.+^${}()|\\/]/g, '\\$&').replace(/\*/g, '[\\s\\S]*').replace(/\?/g, '[\\s\\S]')}$`, 'i');
const regex = (p: Value, flags: string) => { try { return new RegExp(text(p).replace(/\(\?i\)/g, ''), flags); } catch { throw new PsError(`parsing "${text(p)}" - this is not a valid regular expression.`); } };

/** Compares as PowerShell does: the left side decides the kind, and capitals do not matter. */
export function order(a: Value, b: Value, exact = false): number {
  if (typeof a === 'number' || typeof a === 'boolean') { const [x, y] = [num(a), typeof b === 'string' && Number.isNaN(Number(b)) ? NaN : num(b)]; return Number.isNaN(y) ? 1 : x - y; }
  if (isDate(a)) return a.getTime() - toDate(b).getTime();
  if (a instanceof Obj && typeof a.from === 'number' && b instanceof Obj && typeof b.from === 'number') return a.from - b.from;
  if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1;
  const [x, y] = exact ? [text(a), text(b)] : [text(a).toLowerCase(), text(b).toLowerCase()];
  return x === y ? 0 : exact ? (x < y ? -1 : 1) : x.localeCompare(y, 'en');
}
const same = (a: Value, b: Value, exact: boolean) => (a === null || b === null ? a === b : typeof a === 'boolean' ? a === truthy(b) : order(a, b, exact) === 0);

export function operate(name: string, a: Value, b: Value, found: (m: Table) => void): Value {
  const exact = name.startsWith('c') && !name.startsWith('contains');
  const op = exact ? name.slice(1) : name;
  const one = (x: Value): boolean => {
    switch (op) {
      case 'eq': return same(x, b, exact);
      case 'ne': return !same(x, b, exact);
      case 'gt': return x !== null && order(x, b, exact) > 0;
      case 'ge': return x !== null && order(x, b, exact) >= 0;
      case 'lt': return x === null || order(x, b, exact) < 0;
      case 'le': return x === null || order(x, b, exact) <= 0;
      case 'like': return wildcard(text(b)).test(text(x));
      case 'notlike': return !wildcard(text(b)).test(text(x));
      case 'match': case 'notmatch': {
        const m = regex(b, exact ? '' : 'i').exec(text(x));
        if (m && !Array.isArray(a)) { const t = new Table(); m.forEach((g, i) => t.set(String(i), g ?? null)); // A group with a name is found by its name only.
          const names = [...text(b).matchAll(/\\.|\((\?<([A-Za-z_]\w*)>)?(?!\?)/g)].filter((g) => g[0]![0] === '(').map((g) => g[2]); if (names.some(Boolean)) { t.entries.clear(); t.set('0', m[0]); let k = 1; names.forEach((g, i) => { if (!g) t.set(String(k++), m[i + 1] ?? null); }); } for (const [k, v] of Object.entries(m.groups ?? {})) t.set(k, v ?? null); found(t); }
        return Boolean(m) === (op === 'match');
      }
      default: throw new PsError(`The operator -${name} is not part of this practice computer.`);
    }
  };
  switch (op) {
    case 'and': return truthy(a) && truthy(b);
    case 'or': return truthy(a) || truthy(b);
    case 'xor': return truthy(a) !== truthy(b);
    case 'contains': return listOf(a).some((x) => same(x, b, exact));
    case 'notcontains': return !listOf(a).some((x) => same(x, b, exact));
    case 'in': return listOf(b).some((x) => same(x, a, exact));
    case 'notin': return !listOf(b).some((x) => same(x, a, exact));
    case 'join': return listOf(a).map(text).join(text(b));
    case 'split': {
      const [by, most] = Array.isArray(b) ? [b[0]!, num(b[1] ?? 0)] : [b, 0];
      return listOf(a).flatMap((x) => {
        const all = text(x);
        if (most <= 0) return all.split(regex(by, 'i'));
        const out: string[] = [];
        let from = 0;
        for (const m of all.matchAll(regex(by, 'gi'))) { if (out.length >= most - 1) break; out.push(all.slice(from, m.index)); from = m.index + m[0].length; }
        return [...out, all.slice(from)];
      });
    }
    case 'replace': { const [p, r] = Array.isArray(b) ? b : [b, '']; const go = (x: Value) => text(x).replace(regex(p!, exact ? 'g' : 'gi'), text(r).replace(/\$0/g, '$$&')); return Array.isArray(a) ? a.map(go) : go(a); }
    case 'is': case 'isnot': { const t = text(b).toLowerCase(); const kind = typeof a === 'string' ? 'string' : typeof a === 'number' ? 'int' : typeof a === 'boolean' ? 'bool' : isDate(a) ? 'datetime' : Array.isArray(a) ? 'array' : 'object'; return (kind === t) === (op === 'is'); }
    case 'as': try { return cast(text(b).toLowerCase(), a); } catch { return null; }
    case 'band': return num(a) & num(b);
    case 'bor': return num(a) | num(b);
    case 'bxor': return num(a) ^ num(b);
    case 'f': return format(text(a), Array.isArray(b) ? b : [b]);
    case '..': { const [x, y] = [Math.round(num(a)), Math.round(num(b))]; if (Math.abs(y - x) > 20000) throw new PsError('That range is too long for this practice computer.'); return Array.from({ length: Math.abs(y - x) + 1 }, (_, i) => x + (y >= x ? i : -i)); }
    case '+':
      if (Array.isArray(a)) return [...a, ...listOf(b)];
      if (typeof a === 'string') return a + text(b);
      if (isDate(a) && b instanceof Obj) return new Date(a.getTime() + Number(b.from));
      return a === null ? b : num(a) + num(b);
    case '-':
      if (isDate(a)) return b instanceof Obj && typeof b.from === 'number' ? new Date(a.getTime() - b.from) : span(a.getTime() - toDate(b).getTime());
      return num(a) - num(b);
    case '*': if (typeof a === 'string') return a.repeat(Math.min(500, num(b))); return num(a) * num(b);
    case '/': if (num(b) === 0) throw new PsError('Attempted to divide by zero.'); return num(a) / num(b);
    case '%': return num(a) % num(b);
    default: return Array.isArray(a) ? a.filter(one) : one(a);
  }
}

const grouped = (n: number, places: number) => { const [w, f] = Math.abs(n).toFixed(places).split('.'); return `${n < 0 ? '-' : ''}${w!.replace(/\B(?=(\d{3})+$)/g, ',')}${f ? `.${f}` : ''}`; };
export function shape(v: Value, f: string): string {
  if (isDate(v)) return f ? dateFormat(v, f) : text(v);
  if (typeof v === 'number' && f) {
    const m = /^([nfpdx])(\d*)$/i.exec(f);
    if (m) {
      const places = m[2] ? Number(m[2]) : 2;
      const kind = m[1]!.toLowerCase();
      return kind === 'n' ? grouped(v, places) : kind === 'f' ? v.toFixed(places) : kind === 'p' ? `${grouped(v * 100, places)}%` : kind === 'd' ? String(v).padStart(Number(m[2] || 0), '0') : v.toString(16).padStart(Number(m[2] || 0), '0')[m[1] === 'X' ? 'toUpperCase' : 'toLowerCase']();
    }
    const dec = /^[0#,]+(?:\.([0#]+))?$/.exec(f);
    if (dec) return v.toFixed(dec[1]?.length ?? 0);
  }
  return text(v);
}
export const format = (template: string, items: Value[]) => template.replace(/\{\{|\}\}|\{(\d+)(?:,(-?\d+))?(?::([^}]*))?\}/g, (m, i: string, width?: string, f?: string) => {
  if (m === '{{') return '{';
  if (m === '}}') return '}';
  if (Number(i) >= items.length) throw new PsError('Error formatting a string: Index (zero based) must be greater than or equal to zero and less than the size of the argument list.');
  const t = shape(items[Number(i)]!, f ?? '');
  const w = Number(width ?? 0);
  return w < 0 ? t.padEnd(-w) : t.padStart(w);
});

/** The pairs in a table, one object for each. */
export const entriesOf = (t: Table): Obj[] => [...t.entries.values()].map(([k, x]) => new Obj('System.Collections.DictionaryEntry', { Name: k, Key: k, Value: x }, 'System.Collections.DictionaryEntry'));

/** Reads a property. PowerShell asks every item of a list, and gives $null for a name that does not exist. */
export function member(v: Value, name: string): Value {
  const n = name.toLowerCase();
  if (v === null) return n === 'count' || n === 'length' ? 0 : null;
  if (n === 'psobject' && v instanceof Obj) return new Obj('System.Management.Automation.PSObject', { Properties: Object.entries(v.props).map(([k, x]) => new Obj('System.Management.Automation.PSNoteProperty', { Name: k, Value: x }, k)) });
  if (typeof v === 'boolean' && n === 'ispresent') return v;
  if (v instanceof Obj) { const key = Object.keys(v.props).find((k) => k.toLowerCase() === n); return key ? v.props[key]! : n === 'count' ? 1 : null; }
  if (v instanceof Table) return n === 'count' ? v.entries.size : n === 'keys' ? [...v.entries.values()].map(([k]) => k) : n === 'values' ? [...v.entries.values()].map(([, x]) => x) : v.get(name);
  if (Array.isArray(v)) return n === 'count' || n === 'length' ? v.length : unwrap(v.flatMap((x) => listOf(member(x, name))));
  if (typeof v === 'string') return n === 'length' ? v.length : n === 'count' ? 1 : null;
  if (isDate(v)) {
    const p: Record<string, Value> = { year: v.getUTCFullYear(), month: v.getUTCMonth() + 1, day: v.getUTCDate(), hour: v.getUTCHours(), minute: v.getUTCMinutes(), second: v.getUTCSeconds(), dayofweek: days[v.getUTCDay()]!, dayofyear: Math.floor((v.getTime() - Date.UTC(v.getUTCFullYear(), 0, 1)) / 864e5) + 1, date: new Date(Math.floor(v.getTime() / 864e5) * 864e5), timeofday: span(v.getTime() % 864e5) };
    return own(p, n) ?? null;
  }
  return n === 'count' || n === 'length' ? 1 : null;
}

const encodings: Record<string, string> = { unicode: 'utf-16le', utf8: 'utf-8', ascii: 'utf-8' };
export function callMethod(v: Value, name: string, args: Value[]): Value {
  const n = name.toLowerCase();
  const miss = (): never => { throw new PsError(v === null ? 'You cannot call a method on a null-valued expression.' : `Method invocation failed because [${typeof v === 'string' ? 'System.String' : typeof v === 'number' ? 'System.Int32' : typeof v === 'boolean' ? 'System.Boolean' : isDate(v) ? 'System.DateTime' : Array.isArray(v) ? 'System.Object[]' : v instanceof Table ? 'System.Collections.Hashtable' : v instanceof Obj ? v.type : 'System.Management.Automation.ScriptBlock'}] does not contain a method named '${name}'.`); };
  if (v === null) return miss();
  if (n === 'tostring') return args.length ? shape(v, text(args[0])) : text(v);
  if (n === 'gettype') return new Obj('System.RuntimeType', { Name: typeof v === 'string' ? 'String' : typeof v === 'number' ? (Number.isInteger(v) ? 'Int32' : 'Double') : typeof v === 'boolean' ? 'Boolean' : isDate(v) ? 'DateTime' : Array.isArray(v) ? 'Object[]' : v instanceof Table ? 'Hashtable' : v instanceof Obj ? v.type.split('.').at(-1)! : 'ScriptBlock' });
  if (v instanceof Obj && v.type === 'System.Text.Encoding') {
    const enc = encodings[text(v.from as string)]!;
    if (n === 'getstring') return new TextDecoder(enc).decode(Uint8Array.from(listOf(args[0]).map(num)));
    if (n === 'getbytes') { const t = text(args[0]); return enc === 'utf-16le' ? [...t].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8]) : [...new TextEncoder().encode(t)]; }
  }
  if (v instanceof Table && n === 'getenumerator') return entriesOf(v);
  if (v instanceof Table) { if (n === 'containskey' || n === 'contains') return v.entries.has(text(args[0]).toLowerCase()); if (n === 'add') { v.set(text(args[0]), args[1] ?? null); return null; } if (n === 'remove') { v.entries.delete(text(args[0]).toLowerCase()); return null; } }
  if (isDate(v)) {
    const by: Record<string, number> = { adddays: 864e5, addhours: 36e5, addminutes: 6e4, addseconds: 1000 };
    const step = own(by, n);
    if (step) return new Date(v.getTime() + num(args[0]) * step);
    if (n === 'addmonths' || n === 'addyears') { const d = new Date(v); d.setUTCMonth(d.getUTCMonth() + num(args[0]) * (n === 'addyears' ? 12 : 1)); return d; }
    if (n === 'toshortdatestring') return dateFormat(v, 'd');
    if (n === 'toshorttimestring') return dateFormat(v, 't');
    if (n === 'touniversaltime' || n === 'tolocaltime') return v;
  }
  if (typeof v === 'string') {
    const a = args.map(text);
    switch (n) {
      case 'toupper': return v.toUpperCase();
      case 'tolower': return v.toLowerCase();
      case 'trim': return a[0] ? v.replace(new RegExp(`^[${a[0].replace(/[\\\]^-]/g, '\\$&')}]+|[${a[0].replace(/[\\\]^-]/g, '\\$&')}]+$`, 'g'), '') : v.trim();
      case 'trimstart': return v.trimStart();
      case 'trimend': return v.trimEnd();
      case 'split': return a[0] ? v.split(new RegExp(`[${a[0].replace(/[\\\]^-]/g, '\\$&')}]`)) : v.split(/\s/);
      case 'replace': return v.split(a[0]!).join(a[1] ?? '');
      case 'contains': return v.includes(a[0]!);
      case 'startswith': return v.startsWith(a[0]!);
      case 'endswith': return v.endsWith(a[0]!);
      case 'indexof': return v.indexOf(a[0]!);
      case 'lastindexof': return v.lastIndexOf(a[0]!);
      case 'insert': return v.slice(0, num(args[0])) + a[1]! + v.slice(num(args[0]));
      case 'remove': return v.slice(0, num(args[0])) + (args.length > 1 ? v.slice(num(args[0]) + num(args[1])) : '');
      case 'tochararray': return [...v];
      case 'padleft': return v.padStart(num(args[0]), a[1] ?? ' ');
      case 'padright': return v.padEnd(num(args[0]), a[1] ?? ' ');
      case 'substring': { const [from, length] = [num(args[0]), args.length > 1 ? num(args[1]) : v.length - num(args[0])]; if (from < 0 || length < 0 || from + length > v.length) throw new PsError('Exception calling "Substring": Index and length must refer to a location within the string.'); return v.slice(from, from + length); }
    }
  }
  if (Array.isArray(v) && n === 'indexof') return v.findIndex((x) => order(x, args[0]!, true) === 0);
  if (Array.isArray(v) && n === 'contains') return v.some((x) => order(x, args[0]!, true) === 0);
  return miss();
}

/** Rounds 2.5 to 2 and 3.5 to 4, as .NET does. */
const half = (n: number) => { const r = Math.round(n); return Math.abs(n % 1) === 0.5 && r % 2 ? r - 1 : r; };

export function cast(to: string, v: Value): Value {
  if (to.endsWith('[]')) return listOf(v).map((x) => cast(to.slice(0, -2), x));
  switch (to) {
    case 'string': return text(v);
    case 'int': case 'int32': case 'int64': case 'long': case 'uint32': return half(num(v));
    case 'double': case 'decimal': case 'float': return num(v);
    case 'bool': case 'switch': return truthy(v);
    case 'datetime': return toDate(v);
    case 'array': return listOf(v);
    case 'char': return typeof v === 'number' ? String.fromCharCode(v) : text(v).slice(0, 1);
    case 'ordered': case 'hashtable': case 'object': case 'regex': case 'securestring': return v;
    case 'void': return null;
    case 'dayofweek': { const i = days.findIndex((d) => d.toLowerCase() === text(v).toLowerCase()); if (i < 0) throw new PsError(`Cannot convert value "${text(v)}" to type "System.DayOfWeek".`); return choice(days[i]!, i); }
    case 'version': { const p = text(v).split('.').map(num); return new Obj('System.Version', { Major: p[0] ?? 0, Minor: p[1] ?? 0, Build: p[2] ?? -1, Revision: p[3] ?? -1 }, text(v), p.reduce((n, x, i) => n + x * 1e5 ** (3 - i) / 1e5, 0)); }
    case 'timespan': { if (v instanceof Obj) return v; const m = /^(?:(\d+)\.)?(\d+):(\d+)(?::(\d+))?$/.exec(text(v)); if (typeof v === 'number' || !m) throw new PsError(`Cannot convert value "${text(v)}" to type "System.TimeSpan". Write it as days.hours:minutes:seconds.`); return span((Number(m[1] ?? 0) * 86400 + Number(m[2]) * 3600 + Number(m[3]) * 60 + Number(m[4] ?? 0)) * 1000); }
    case 'pscustomobject': case 'psobject': return v instanceof Table ? new Obj('PSCustomObject', Object.fromEntries(v.entries.values())) : v;
    default: throw new PsError(`Unable to find type [${to}].`);
  }
}

export function statics(type: string, name: string, args: Value[] | null): Value {
  const n = name.toLowerCase();
  const a = args ?? [];
  if (type === 'math') { const f: Record<string, () => number> = { floor: () => Math.floor(num(a[0])), ceiling: () => Math.ceil(num(a[0])), abs: () => Math.abs(num(a[0])), max: () => Math.max(num(a[0]), num(a[1])), min: () => Math.min(num(a[0]), num(a[1])), sqrt: () => Math.sqrt(num(a[0])), pow: () => num(a[0]) ** num(a[1]), round: () => { const k = 10 ** num(a[1] ?? 0); return Number((half(Number((num(a[0]) * k).toPrecision(15))) / k).toFixed(num(a[1] ?? 0))); } }; const go = own(f, n); if (go) return go(); }
  if (type === 'string') { if (n === 'isnullorempty') return !text(a[0]); if (n === 'isnullorwhitespace') return !text(a[0]).trim(); if (n === 'join') return listOf(a[1]).map(text).join(text(a[0])); if (n === 'empty') return ''; if (n === 'format') return format(text(a[0]), a.slice(1)); if (n === 'concat') return a.map(text).join(''); }
  if (type === 'convert') {
    if (n === 'frombase64string') { const t = text(a[0]).replace(/\s/g, ''); if (!/^[A-Za-z0-9+/]*={0,2}$/.test(t) || t.length % 4) throw new PsError('Exception calling "FromBase64String": The input is not a valid Base-64 string.'); return [...atob(t)].map((c) => c.charCodeAt(0)); }
    if (n === 'tobase64string') return btoa(String.fromCharCode(...listOf(a[0]).map(num)));
    if (n === 'toint32') return parseInt(text(a[0]), num(a[1] ?? 10));
    if (n === 'tostring') return num(a[0]).toString(num(a[1] ?? 10));
  }
  if (type === 'math' && n === 'pi') return Math.PI;
  if (type === 'int' || type === 'int32') { if (n === 'maxvalue') return 2147483647; if (n === 'minvalue') return -2147483648; if (n === 'parse') return num(a[0]); }
  if (type === 'datetime' && (n === 'parse' || n === 'parseexact')) return toDate(a[0]);
  if (type === 'guid' && n === 'empty') return '00000000-0000-0000-0000-000000000000';
  if (type === 'environment' && n === 'newline') return '\r\n';
  if (type === 'text.encoding' && Object.hasOwn(encodings, n)) return new Obj('System.Text.Encoding', {}, undefined, n);
  throw new PsError(`This practice computer does not know [${type}]::${name}.`);
}
