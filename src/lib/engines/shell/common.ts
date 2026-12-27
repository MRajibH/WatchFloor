/** Small helpers that every command shares. */
import { can, file, lookup, modeText, parent, sizeOf } from './fs.ts';
import type { FsNode, Result, World } from './types.ts';

export const ok = (out = ''): Result => ({ out, code: 0 });
export const bad = (err: string, code = 1): Result => ({ out: '', err, code });
export const lines = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'));

/** Splits "-la dir -n 5" into flags, values, and the rest. */
export function options(args: string[], withValue = '') {
  const flags = new Map<string, string>();
  const rest: string[] = [];
  let only = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (only || a === '-' || !a.startsWith('-')) rest.push(a);
    else if (a === '--') only = true;
    else if (a.startsWith('--')) { const [k, v] = a.slice(2).split('='); flags.set(k!, v ?? ''); }
    else if (/^-\d+$/.test(a) && withValue.includes('n')) flags.set('n', a.slice(1));
    else for (let j = 1; j < a.length; j++) {
      const f = a[j]!;
      if (withValue.includes(f)) { flags.set(f, a.slice(j + 1) || (args[++i] ?? '')); break; }
      flags.set(f, '');
    }
  }
  return { flags, rest, has: (...names: string[]) => names.some((n) => flags.has(n)) };
}
export const strange = (cmd: string, flags: Map<string, string>, known: string): Result | null => {
  const f = [...flags.keys()].find((x) => x.length === 1 && !known.includes(x));
  return f ? bad(`${cmd}: invalid option -- '${f}'\nThis practice shell knows: ${[...known].map((k) => `-${k}`).join(' ')}`, 2) : null;
};

export function read(cmd: string, w: World, paths: string[], stdin: string | null): { texts: [string, string][]; errors: string[] } {
  if (!paths.length) return { texts: stdin === null ? [] : [['', stdin]], errors: stdin === null ? [`${cmd}: give me a file, or send text in with a | sign`] : [] };
  const texts: [string, string][] = [];
  const errors: string[] = [];
  for (const p of paths) {
    const f = lookup(w, p);
    if ('error' in f) errors.push(`${cmd}: ${p}: ${f.error}`);
    else if (f.node.type === 'dir') errors.push(`${cmd}: ${p}: Is a directory`);
    else if (!can(w, f.node, 4)) errors.push(`${cmd}: ${p}: Permission denied`);
    else texts.push([p, f.node.content]);
  }
  return { texts, errors };
}
export const join = (out: string[], errors: string[]): Result => ({ out: out.join('\n'), ...(errors.length ? { err: errors.join('\n') } : {}), code: errors.length ? 1 : 0 });
export const pattern = (text: string, flags: string) => { try { return new RegExp(text, flags); } catch { return null; } };
/** Turns a grep or sed pattern into a JavaScript one. Basic patterns treat +?(){}| as plain text unless a backslash comes first. */
export function toRegex(text: string, extended: boolean, flags = ''): RegExp | null {
  let out = '';
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (c === '\\' && i + 1 < text.length) { const n = text[++i]!; out += !extended && '+?(){}|'.includes(n) ? n : n === '<' || n === '>' ? '\\b' : `\\${n}`; }
    else if (!extended && '+?(){}|'.includes(c)) out += `\\${c}`;
    else if (c === '[') {
      let j = i + 1;
      if (text[j] === '^') j++;
      if (text[j] === ']') j++;
      while (j < text.length && text[j] !== ']') j = text.startsWith('[:', j) ? text.indexOf(':]', j) + 2 : j + 1;
      const names: Record<string, string> = { digit: '0-9', alpha: 'A-Za-z', alnum: 'A-Za-z0-9', space: '\\s', upper: 'A-Z', lower: 'a-z', punct: '!-\\/:-@\\[-`{-~' };
      out += `[${text.slice(i + 1, j).replace(/\[:(\w+):\]/g, (_, n: string) => names[n] ?? '').replace(/^(\^?)\]/, '$1\\]')}]`;
      i = j;
    } else out += c;
  }
  return pattern(out, flags);
}
export const human = (n: number) => (n < 1024 ? String(n) : n < 1048576 ? `${(n / 1024).toFixed(1)}K` : n < 1073741824 ? `${(n / 1048576).toFixed(1)}M` : `${(n / 1073741824).toFixed(1)}G`);
export const longLine = (node: FsNode, name: string, h: boolean) => `${modeText(node)} ${node.type === 'dir' ? 2 : 1} ${node.owner.padEnd(9)} ${node.group.padEnd(9)} ${(h ? human(sizeOf(node)) : String(sizeOf(node))).padStart(8)} ${node.time} ${name}`;

export const clock = (w: World) => { const [, mon, day, time] = w.date.split(/\s+/); return `${mon} ${day!.padStart(2)} ${time!.slice(0, 5)}`; };
export const reach = (w: World, name: string) => w.hosts[name.toLowerCase()] ?? Object.values(w.hosts).find((h) => h.ip === name);

export function write(w: World, path: string | undefined, content: (old: string | null) => string, cmd: string): Result {
  if (!path) return bad(`${cmd}: missing file name`);
  const at = parent(w, path);
  if ('error' in at) return bad(`${cmd}: ${path}: ${at.error}`);
  const old = at.dir.children[at.name];
  if (old?.type === 'dir') return bad(`${cmd}: ${path}: Is a directory`);
  if (old ? !can(w, old, 2) : !can(w, at.dir, 2)) return bad(`${cmd}: ${path}: Permission denied`);
  if (old) Object.assign(old, { content: content(old.content), time: clock(w) });
  else at.dir.children[at.name] = file(content(null), { owner: w.user, group: w.groups[0]!, time: clock(w) });
  return ok();
}


const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** The clock of the practice computer, and the time of a file, as dates that can be compared. */
export const clockDate = (w: World): Date => { const [, mon, day, time, year] = w.date.split(/\s+/); return new Date(`${year}-${String(months.indexOf(mon!) + 1).padStart(2, '0')}-${day!.padStart(2, '0')}T${time}Z`); };
export const fileDate = (w: World, node: FsNode): Date => {
  const [mon, day, time] = node.time.split(/\s+/);
  const now = clockDate(w);
  const at = (year: number) => new Date(Date.UTC(year, months.indexOf(mon!), Number(day), ...(time!.split(':').map(Number) as [number, number])));
  return at(now.getUTCFullYear()) > new Date(now.getTime() + 60_000) ? at(now.getUTCFullYear() - 1) : at(now.getUTCFullYear());
};
export const unescape = (t: string): string => t.replace(/\\([nt\\"])/g, (_, c: string) => ({ n: '\n', t: '\t' })[c] ?? c);
export const needRoot = (w: World, what: string): Result | null => (w.user === 'root' ? null : bad(`${what}: Permission denied. This needs administrator rights, so try it with sudo.`));
