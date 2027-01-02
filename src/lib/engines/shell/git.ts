import { sha1 } from '../sha1.ts';
import { bad, clock, clockDate, lines, ok } from './common.ts';
import { dir, file, lookup, parent, resolve } from './fs.ts';
import type { Cmd, FsNode, Result, World } from './types.ts';

/**
 * A small Git. Its objects are built byte for byte like the real ones, so a commit made here has
 * the same name as the same commit made by the real Git. tests/unit/git.test.ts checks that.
 */
type Blob = { text: string; run: boolean };
type Tree = Record<string, Blob>;
type Commit = { id: string; parents: string[]; message: string; who: string; at: Date; tree: Tree };
export type Repo = {
  root: string; branch: string; branches: Record<string, string>; commits: Record<string, Commit>; index: Tree;
  remotes: Record<string, { url: string; branches: Record<string, string> }>; follows: Record<string, string>; config: Record<string, string>;
};
const repos = new WeakMap<World, Repo[]>();

const bytes = (t: string) => new TextEncoder().encode(t);
const hash = (kind: string, body: Uint8Array) => { const head = bytes(`${kind} ${body.length}\0`); const all = new Uint8Array(head.length + body.length); all.set(head); all.set(body, head.length); return sha1(all); };
const blobId = (b: Blob) => hash('blob', bytes(b.text));
function treeId(t: Tree): string {
  const rows = new Map<string, { mode: string; id: string; key: string }>();
  const below = new Map<string, Tree>();
  for (const [path, b] of Object.entries(t)) { const cut = path.indexOf('/'); if (cut < 0) rows.set(path, { mode: b.run ? '100755' : '100644', id: blobId(b), key: path }); else { const d = path.slice(0, cut); if (!below.has(d)) below.set(d, {}); below.get(d)![path.slice(cut + 1)] = b; } }
  for (const [d, x] of below) rows.set(d, { mode: '40000', id: treeId(x), key: `${d}/` });
  const parts = [...rows].sort(([, a], [, b]) => (a.key < b.key ? -1 : 1)).flatMap(([n, r]) => [bytes(`${r.mode} ${n}\0`), Uint8Array.from(r.id.match(/../g)!.map((h) => parseInt(h, 16)))]);
  const body = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { body.set(p, at); at += p.length; }
  return hash('tree', body);
}
const commitId = (c: Omit<Commit, 'id'>) => { const stamp = `${c.who} ${Math.floor(c.at.getTime() / 1000)} +0000`; return hash('commit', bytes(`tree ${treeId(c.tree)}\n${c.parents.map((p) => `parent ${p}\n`).join('')}author ${stamp}\ncommitter ${stamp}\n\n${c.message}\n`)); };
const short = (id: string) => id.slice(0, 7);
const same = (a?: Blob, b?: Blob) => a?.text === b?.text && a?.run === b?.run;
const fatal = (t: string, code = 128) => bad(`fatal: ${t}`, code);

const list = (w: World) => { if (!repos.has(w)) repos.set(w, []); return repos.get(w)!; };
/** The repository that the current folder belongs to. */
export const repoOf = (w: World, path = w.cwd): Repo | undefined => { const full = resolve(w, path); return list(w).filter((r) => full === r.root || full.startsWith(`${r.root}/`)).sort((a, b) => b.root.length - a.root.length)[0]; };

/** All files in the working folder, by their path inside the repository. */
function working(w: World, r: Repo): Tree {
  const out: Tree = {};
  const walk = (n: FsNode, at: string) => { if (n.type === 'file') out[at] = { text: n.content, run: (n.mode & 0o100) > 0 }; else for (const [name, c] of Object.entries(n.children)) if (!(at === '' && name === '.git')) walk(c, at ? `${at}/${name}` : name); };
  const top = lookup({ ...w, user: 'root' }, r.root);
  if ('node' in top) walk(top.node, '');
  return out;
}
function putFile(w: World, r: Repo, path: string, b: Blob | undefined) {
  const parts = path.split('/');
  const top = lookup(w, r.root);
  let at = 'node' in top && top.node.type === 'dir' ? top.node : null;
  const mine = { owner: w.user, group: w.groups[0]!, time: clock(w) };
  const way: [NonNullable<typeof at>, string][] = [];
  for (const p of parts.slice(0, -1)) { if (!at) return; way.push([at, p]); const next = (at.children[p] ??= dir({}, mine)); at = next.type === 'dir' ? next : null; }
  if (!at) return;
  const name = parts.at(-1)!;
  if (b) { const old = at.children[name]; if (old?.type === 'file') Object.assign(old, { content: b.text, time: mine.time, mode: (old.mode & ~0o111) | (b.run ? 0o111 : 0) }); else at.children[name] = file(b.text, { ...mine, mode: b.run ? 0o755 : 0o644 }); return; }
  delete at.children[name];
  for (const [d, n] of way.reverse()) { const x = d.children[n]; if (x?.type === 'dir' && !Object.keys(x.children).length) delete d.children[n]; }
}

/** Does .gitignore leave this path out? The last rule that fits decides. */
function ignored(t: Tree, path: string): boolean {
  let out = false;
  for (const raw of lines(t['.gitignore']?.text ?? '')) {
    let p = raw.trimEnd();
    if (!p || p.startsWith('#')) continue;
    const back = p.startsWith('!');
    if (back) p = p.slice(1);
    const onlyDir = p.endsWith('/');
    if (onlyDir) p = p.slice(0, -1);
    const fixed = p.includes('/');
    p = p.replace(/^\//, '');
    const re = new RegExp(`^${p.replace(/[.+^${}()|\\]/g, '\\$&').replace(/\*\*\/?/g, '\u0001').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]').replace(/\u0001/g, '.*')}$`);
    const parts = path.split('/');
    const hit = parts.some((_, i) => { const isFile = i === parts.length - 1; if (onlyDir && isFile) return false; return re.test(fixed ? parts.slice(0, i + 1).join('/') : parts[i]!); });
    if (hit) out = !back;
  }
  return out;
}

// Comparing ------------------------------------------------------------------
type Op = { kind: ' ' | '-' | '+'; text: string };
const cut = (t: string) => { if (t === '') return []; const l = t.split('\n'); if (l.at(-1) === '') l.pop(); else l[l.length - 1] += '\n\\ No newline at end of file'; return l; };
/** The shortest list of changes, found as Git does: step by step from the top (Myers). */
export function changes(a: string, b: string): Op[] {
  const [x, y] = [cut(a), cut(b)];
  let start = 0;
  while (start < x.length && start < y.length && x[start] === y[start]) start++;
  let end = 0;
  while (end < x.length - start && end < y.length - start && x[x.length - 1 - end] === y[y.length - 1 - end]) end++;
  const [p, q] = [x.slice(start, x.length - end), y.slice(start, y.length - end)];
  const long = Array.from({ length: p.length + 1 }, () => new Uint32Array(q.length + 1));
  for (let i = p.length - 1; i >= 0; i--) for (let j = q.length - 1; j >= 0; j--) long[i]![j] = p[i] === q[j] ? long[i + 1]![j + 1]! + 1 : Math.max(long[i + 1]![j]!, long[i]![j + 1]!);
  const mid: Op[] = [];
  let [i, j] = [0, 0];
  while (i < p.length || j < q.length) {
    if (i < p.length && j < q.length && p[i] === q[j]) { mid.push({ kind: ' ', text: p[i]! }); i++; j++; }
    else if (i < p.length && (j >= q.length || long[i + 1]![j]! >= long[i]![j + 1]!)) mid.push({ kind: '-', text: p[i++]! });
    else mid.push({ kind: '+', text: q[j++]! });
  }
  const ops = [...x.slice(0, start).map((text): Op => ({ kind: ' ', text })), ...mid, ...x.slice(x.length - end).map((text): Op => ({ kind: ' ', text }))];
  // A block of new lines slides down as far as it can, so that it ends where a person would end it.
  for (const kind of ['+', '-'] as const) for (let s = 0; s < ops.length; s++) {
    if (ops[s]!.kind !== kind || ops[s - 1]?.kind === kind) continue;
    let e = s;
    while (ops[e + 1]?.kind === kind) e++;
    while (ops[e + 1]?.kind === ' ' && ops[e + 1]!.text === ops[s]!.text) { const first = ops[s]!; const next = ops[e + 1]!; ops[s] = { kind: ' ', text: first.text }; ops[e + 1] = { kind, text: next.text }; s++; e++; }
    s = e;
  }
  return ops;
}
function hunks(ops: Op[]): string[] {
  const out: string[] = [];
  const hot = ops.flatMap((o, i) => (o.kind === ' ' ? [] : [i]));
  for (let k = 0; k < hot.length;) {
    let last = k;
    while (last + 1 < hot.length && hot[last + 1]! - hot[last]! <= 7) last++;
    const [from, to] = [Math.max(0, hot[k]! - 3), Math.min(ops.length - 1, hot[last]! + 3)];
    const before = ops.slice(0, from);
    const part = ops.slice(from, to + 1);
    const count = (l: Op[], kind: string) => l.filter((o) => o.kind !== kind).length;
    const range = (start: number, n: number) => (n === 1 ? `${start + 1}` : `${n ? start + 1 : start},${n}`);
    const title = before.filter((o) => o.kind !== '+').findLast((o) => /^[A-Za-z_$]/.test(o.text))?.text.trimEnd().slice(0, 80);
    out.push(`@@ -${range(count(before, '+'), count(part, '+'))} +${range(count(before, '-'), count(part, '-'))} @@${title ? ` ${title}` : ''}`, ...part.map((o) => o.kind + o.text));
    k = last + 1;
  }
  return out;
}
const mode = (b: Blob) => (b.run ? '100755' : '100644');
function diffFile(path: string, a: Blob | undefined, b: Blob | undefined): string[] {
  const out = [`diff --git a/${path} b/${path}`];
  const ids = `${a ? short(blobId(a)) : '0000000'}..${b ? short(blobId(b)) : '0000000'}`;
  if (!a) out.push(`new file mode ${mode(b!)}`); else if (!b) out.push(`deleted file mode ${mode(a)}`); else if (a.run !== b.run) out.push(`old mode ${mode(a)}`, `new mode ${mode(b)}`);
  if (a?.text !== b?.text) { out.push(`index ${ids}${a && b && a.run === b.run ? ` ${mode(a)}` : ''}`); const h = hunks(changes(a?.text ?? '', b?.text ?? '')); if (h.length) out.push(`--- ${a ? `a/${path}` : '/dev/null'}`, `+++ ${b ? `b/${path}` : '/dev/null'}`, ...h); }
  return out;
}
const names = (...t: Tree[]) => [...new Set(t.flatMap((x) => Object.keys(x)))].sort();
const differ = (a: Tree, b: Tree) => names(a, b).filter((p) => !same(a[p], b[p]));
const fullDiff = (a: Tree, b: Tree, only?: string[]) => differ(a, b).filter((p) => !only?.length || only.some((o) => o === '' || p === o || p.startsWith(`${o}/`))).flatMap((p) => diffFile(p, a[p], b[p])).join('\n');
const tally = (a: Tree, b: Tree) => differ(a, b).map((p) => { const ops = changes(a[p]?.text ?? '', b[p]?.text ?? ''); return { path: p, plus: ops.filter((o) => o.kind === '+').length, minus: ops.filter((o) => o.kind === '-').length, made: !a[p], gone: !b[p], mode: mode(b[p] ?? a[p]!), was: mode(a[p] ?? b[p]!) }; });
function summary(t: ReturnType<typeof tally>): string {
  const [plus, minus] = [t.reduce((n, x) => n + x.plus, 0), t.reduce((n, x) => n + x.minus, 0)];
  const s = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;
  return ` ${s(t.length, 'file')} changed${plus || !minus ? `, ${s(plus, 'insertion')}(+)` : ''}${minus || !plus ? `, ${s(minus, 'deletion')}(-)` : ''}`;
}
const modeLines = (t: ReturnType<typeof tally>) => t.flatMap((x) => (x.made ? [` create mode ${x.mode} ${x.path}`] : x.gone ? [` delete mode ${x.mode} ${x.path}`] : x.was !== x.mode ? [` mode change ${x.was} => ${x.mode} ${x.path}`] : []));
function stat(t: ReturnType<typeof tally>): string[] {
  const wide = Math.max(...t.map((x) => x.path.length));
  const top = Math.max(...t.map((x) => x.plus + x.minus));
  const digits = String(top).length;
  const room = 80 - wide - digits - 6;
  const bar = (n: number) => (top <= room ? n : n ? Math.max(1, Math.round((n * room) / top)) : 0);
  return [...t.map((x) => ` ${x.path.padEnd(wide)} | ${String(x.plus + x.minus).padStart(digits)} ${'+'.repeat(bar(x.plus))}${'-'.repeat(bar(x.minus))}`.trimEnd()), summary(t), ...modeLines(t)];
}

// Commands -------------------------------------------------------------------
const headId = (r: Repo): string | undefined => r.branches[r.branch];
const headTree = (r: Repo): Tree => (headId(r) ? r.commits[headId(r)!]!.tree : {});
function find(r: Repo, name: string): Commit | undefined {
  const m = /^(.+?)((?:~\d*|\^)*)$/.exec(name);
  if (!m) return undefined;
  const base = m[1]!;
  let id: string | undefined = base === 'HEAD' || base === '@' ? headId(r) : r.branches[base] ?? r.remotes[base.split('/')[0]!]?.branches[base.split('/').slice(1).join('/')] ?? (/^[0-9a-f]{4,40}$/.test(base) ? Object.keys(r.commits).find((c) => c.startsWith(base)) : undefined);
  for (const step of m[2]!.match(/~\d*|\^/g) ?? []) for (let n = step === '^' || step === '~' ? 1 : Number(step.slice(1)); n > 0; n--) id = id && r.commits[id]?.parents[0];
  return id ? r.commits[id] : undefined;
}
function history(r: Repo, from: string | undefined): Commit[] {
  const seen = new Map<string, Commit>();
  const wait = from ? [from] : [];
  while (wait.length) { const id = wait.shift()!; if (seen.has(id)) continue; const c = r.commits[id]!; seen.set(id, c); wait.push(...c.parents); }
  return [...seen.values()].sort((a, b) => b.at.getTime() - a.at.getTime());
}
const config = (w: World, r: Repo | undefined, key: string): string | undefined => {
  if (r && Object.hasOwn(r.config, key)) return r.config[key];
  const f = lookup(w, '~/.gitconfig');
  let part = '';
  for (const l of 'node' in f && f.node.type === 'file' ? lines(f.node.content) : []) { const s = /^\[(\w+)\]/.exec(l); if (s) part = s[1]!; const kv = /^\s*(\w+)\s*=\s*(.*)$/.exec(l); if (kv && `${part}.${kv[1]}`.toLowerCase() === key.toLowerCase()) return kv[2]; }
  return undefined;
};
const labels = (r: Repo, id: string): string => {
  const all = [...(headId(r) === id ? [`HEAD -> ${r.branch}`] : []), ...Object.entries(r.remotes).flatMap(([n, x]) => Object.entries(x.branches).filter(([, c]) => c === id).map(([b]) => `${n}/${b}`)), ...Object.entries(r.branches).filter(([b, c]) => c === id && b !== r.branch).map(([b]) => b)];
  return all.length ? ` (${all.join(', ')})` : '';
};
const gitDate = (d: Date) => { const s = d.toUTCString(); const m = /^(\w+), (\d+) (\w+) (\d+) ([\d:]+)/.exec(s)!; return `${m[1]} ${m[3]} ${Number(m[2])} ${m[5]} ${m[4]} +0000`; };
const entry = (r: Repo, c: Commit) => [`commit ${c.id}${labels(r, c.id)}`, ...(c.parents.length > 1 ? [`Merge: ${c.parents.map(short).join(' ')}`] : []), `Author: ${c.who}`, `Date:   ${gitDate(c.at)}`, '', ...c.message.split('\n').map((l) => (l ? `    ${l}` : ''))].join('\n');

/** How a branch stands to the one it follows on the server. */
function against(r: Repo): string[] {
  const up = r.follows[r.branch];
  if (!up) return [];
  const there = find(r, up)?.id;
  const [mine, theirs] = [history(r, headId(r)).map((c) => c.id), history(r, there).map((c) => c.id)];
  const ahead = mine.filter((c) => !theirs.includes(c)).length;
  return ahead ? [`Your branch is ahead of '${up}' by ${ahead} commit${ahead === 1 ? '' : 's'}.`, '  (use "git push" to publish your local commits)', ''] : [`Your branch is up to date with '${up}'.`, ''];
}
function status(w: World, r: Repo, brief: boolean): string {
  const [now, head] = [working(w, r), headTree(r)];
  const staged = differ(head, r.index);
  const changed = Object.keys(r.index).filter((p) => !same(r.index[p], now[p])).sort();
  const extra = new Set<string>();
  for (const p of Object.keys(now)) if (!r.index[p] && !ignored(now, p)) { const parts = p.split('/'); let show = p; for (let i = 1; i < parts.length; i++) { const d = `${parts.slice(0, i).join('/')}/`; if (!Object.keys(r.index).some((x) => x.startsWith(d))) { show = d; break; } } extra.add(show); }
  const untracked = [...extra].sort();
  const word = (a?: Blob, b?: Blob) => (!a ? 'new file:   ' : !b ? 'deleted:    ' : 'modified:   ');
  if (brief) return [...names(Object.fromEntries([...staged, ...changed].map((p) => [p, { text: '', run: false }]))).map((p) => `${staged.includes(p) ? (!head[p] ? 'A' : !r.index[p] ? 'D' : 'M') : ' '}${changed.includes(p) ? (now[p] ? 'M' : 'D') : ' '} ${p}`), ...untracked.map((p) => `?? ${p}`)].join('\n');
  const out = [`On branch ${r.branch}`, ...against(r)];
  if (!headId(r)) out.push('', 'No commits yet', '');
  if (staged.length) out.push('Changes to be committed:', headId(r) ? '  (use "git restore --staged <file>..." to unstage)' : '  (use "git rm --cached <file>..." to unstage)', ...staged.map((p) => `\t${word(head[p], r.index[p])}${p}`), '');
  if (changed.length) out.push('Changes not staged for commit:', `  (use "git add${changed.some((p) => !now[p]) ? '/rm' : ''} <file>..." to update what will be committed)`, '  (use "git restore <file>..." to discard changes in working directory)', ...changed.map((p) => `\t${word(r.index[p], now[p])}${p}`), '');
  if (untracked.length) out.push('Untracked files:', '  (use "git add <file>..." to include in what will be committed)', ...untracked.map((p) => `\t${p}`), '');
  if (!staged.length) out.push(changed.length ? 'no changes added to commit (use "git add" and/or "git commit -a")' : untracked.length ? 'nothing added to commit but untracked files present (use "git add" to track)' : headId(r) ? 'nothing to commit, working tree clean' : 'nothing to commit (create/copy files and use "git add" to track)');
  return out.join('\n').trimEnd();
}
/** The path inside the repository for what was typed. An empty text means everything. */
const inside = (w: World, r: Repo, typed: string): string | null => { const full = resolve(w, typed); return full === r.root ? '' : full.startsWith(`${r.root}/`) ? full.slice(r.root.length + 1) : null; };
const under = (paths: string[], at: string) => paths.filter((p) => at === '' || p === at || p.startsWith(`${at}/`));
const commit = (r: Repo, c: Omit<Commit, 'id'>): Commit => { const made = { ...c, id: commitId(c) }; r.commits[made.id] = made; r.branches[r.branch] = made.id; return made; };
/** What a code host such as GitHub looks for in every push. */
const keys = /\b(lfk_live_[A-Za-z0-9]{16,}|ghp_[A-Za-z0-9]{36}|AKIA[0-9A-Z]{16})\b/;

function run(args: string[], w: World): Result {
  const [what, ...rest] = args;
  const flag = (...n: string[]) => rest.some((a) => n.includes(a));
  const after = (...n: string[]) => { const i = rest.findIndex((a) => n.includes(a)); return i >= 0 ? rest[i + 1] : undefined; };
  const plain = rest.filter((a, i) => !a.startsWith('-') && !/^(-n|-a?m)$/.test(rest[i - 1] ?? ''));
  if (!what || what === 'help' || what === '--help') return ok(`usage: git <command>\n\nThis practice Git knows:\n${['init', 'status', 'add', 'commit', 'log', 'diff', 'show', 'restore', 'rm', 'branch', 'switch', 'merge', 'remote', 'push', 'config'].join(' ')}`);
  if (what === '--version' || what === 'version') return ok('git version 2.52.0');
  if (what === 'init') {
    const at = resolve(w, plain[0] ?? '.');
    if (!('node' in lookup(w, at))) { const p = parent(w, at); if ('error' in p) return fatal(`cannot mkdir ${plain[0]}: ${p.error}`); p.dir.children[p.name] = dir({}, { owner: w.user, group: w.groups[0]!, time: clock(w) }); }
    const old = list(w).find((r) => r.root === at);
    if (old) return ok(`Reinitialized existing Git repository in ${at}/.git/`);
    const name = config(w, undefined, 'init.defaultBranch') ?? 'main';
    list(w).push({ root: at, branch: name, branches: {}, commits: {}, index: {}, remotes: {}, follows: {}, config: {} });
    const top = lookup(w, at);
    const mine = { owner: w.user, group: w.groups[0]!, time: clock(w) };
    if ('node' in top && top.node.type === 'dir') top.node.children['.git'] = dir({ HEAD: file(`ref: refs/heads/${name}\n`, mine), config: file('[core]\n\trepositoryformatversion = 0\n\tfilemode = true\n\tbare = false\n', mine), objects: dir({}, mine), refs: dir({ heads: dir({}, mine), tags: dir({}, mine) }, mine) }, mine);
    return ok(`Initialized empty Git repository in ${at}/.git/`);
  }
  const here = repoOf(w);
  if (what === 'config') {
    const wide = flag('--global');
    if (flag('--list', '-l')) { const f = lookup(w, '~/.gitconfig'); const out: string[] = []; let part = ''; for (const l of 'node' in f && f.node.type === 'file' ? lines(f.node.content) : []) { const s = /^\[(\w+)\]/.exec(l); if (s) part = s[1]!; const kv = /^\s*(\w+)\s*=\s*(.*)$/.exec(l); if (kv) out.push(`${part}.${kv[1]!.toLowerCase()}=${kv[2]}`); } return ok([...out, ...Object.entries(here?.config ?? {}).map(([k, v]) => `${k.toLowerCase()}=${v}`)].join('\n')); }
    const [key, value] = plain;
    if (!key || !/^\w+\.\w+/.test(key)) return bad(`error: key does not contain a section: ${key ?? ''}`, 1);
    if (value === undefined) { const v = config(w, wide ? undefined : here, key); return v === undefined ? { out: '', code: 1 } : ok(v); }
    if (!wide) { if (!here) return fatal('not in a git directory'); here.config[key] = value; return ok(); }
    const [s, k] = key.split('.') as [string, string];
    const at = parent(w, '~/.gitconfig');
    if ('error' in at) return fatal(at.error);
    const f = at.dir.children['.gitconfig'];
    const text = f?.type === 'file' ? lines(f.content) : [];
    const head = text.findIndex((l) => l === `[${s}]`);
    if (head < 0) text.push(`[${s}]`, `\t${k} = ${value}`);
    else { const next = text.findIndex((l, i) => i > head && l.startsWith('[')); const line = text.findIndex((l, i) => i > head && (next < 0 || i < next) && new RegExp(`^\\s*${k}\\s*=`, 'i').test(l)); if (line >= 0) text[line] = `\t${k} = ${value}`; else text.splice(next < 0 ? text.length : next, 0, `\t${k} = ${value}`); }
    at.dir.children['.gitconfig'] = file(`${text.join('\n')}\n`, { owner: w.user, group: w.groups[0]!, time: clock(w) });
    return ok();
  }
  if (!here) return fatal('not a git repository (or any of the parent directories): .git');
  const r = here;
  const now = () => working(w, r);
  const paths = (typed: string[], from: Tree): { found: string[]; missing?: string } => { const found = new Set<string>(); for (const t of typed) { const at = inside(w, r, t); const hits = at === null ? [] : under(Object.keys(from), at); if (!hits.length && !(at === '')) return { found: [], missing: t }; hits.forEach((h) => found.add(h)); } return { found: [...found] }; };

  switch (what) {
    case 'status': return ok(status(w, r, flag('-s', '--short')));
    case 'add': {
      const all = now();
      if (!plain.length && !flag('-A', '--all')) return bad("Nothing specified, nothing added.\nhint: Maybe you wanted to say 'git add .'?", 0);
      const asked = plain.length ? plain : ['.'];
      const { found, missing } = paths(asked, { ...all, ...r.index });
      if (missing !== undefined) return fatal(`pathspec '${missing}' did not match any files`);
      const named = asked.map((a) => inside(w, r, a)).filter((a): a is string => a !== null && a !== '' && !r.index[a] && ignored(all, a));
      if (named.length && !flag('-f', '--force')) return bad(`The following paths are ignored by one of your .gitignore files:\n${named.join('\n')}\nhint: Use -f if you really want to add them.\nhint: Turn this message off by running\nhint: "git config advice.addIgnoredFile false"`, 1);
      for (const p of found) { if (!all[p]) delete r.index[p]; else if (r.index[p] || flag('-f', '--force') || !ignored(all, p)) r.index[p] = all[p]!; }
      return ok();
    }
    case 'commit': {
      const say = rest.flatMap((a, i) => (/^-a?m$/.test(a) ? [rest[i + 1] ?? ''] : a.startsWith('--message=') ? [a.slice(10)] : []));
      const amend = flag('--amend');
      const old = headId(r) ? r.commits[headId(r)!] : undefined;
      if (amend && !old) return fatal('You have nothing to amend.');
      if (flag('-a', '-am', '--all')) { const all = now(); for (const p of Object.keys(r.index)) if (all[p]) r.index[p] = all[p]!; else delete r.index[p]; }
      const message = say.length ? say.join('\n\n').trim() : amend && flag('--no-edit') ? old!.message : null;
      const [name, mail] = [config(w, r, 'user.name'), config(w, r, 'user.email')];
      if (!name || !mail) return bad('Author identity unknown\n\n*** Please tell me who you are.\n\nRun\n\n  git config --global user.email "you@example.com"\n  git config --global user.name "Your Name"\n\nto set your account\'s default identity.', 128);
      const before = amend ? (old!.parents[0] ? r.commits[old!.parents[0]]!.tree : {}) : headTree(r);
      if (!amend && !differ(headTree(r), r.index).length) return { out: status(w, r, false).replace('\nNo commits yet\n', '\nInitial commit\n'), code: 1 };
      if (message === null) return bad('The real Git opens a text editor here. This practice computer has none, so write the message in the same line: git commit -m "Your message"', 1);
      if (!message) return bad('Aborting commit due to empty commit message.', 1);
      const c = commit(r, { parents: amend ? old!.parents : old ? [old.id] : [], message, who: `${name} <${mail}>`, at: clockDate(w), tree: { ...r.index } });
      const t = tally(before, c.tree);
      return ok([`[${r.branch}${c.parents.length || amend ? '' : ' (root-commit)'} ${short(c.id)}] ${message.split('\n')[0]}`, ...(amend ? [` Date: ${gitDate(c.at)}`] : []), summary(t), ...modeLines(t)].join('\n'));
    }
    case 'log': {
      const from = plain.length ? find(r, plain[0]!) : undefined;
      if (plain.length && !from) return fatal(`ambiguous argument '${plain[0]}': unknown revision or path not in the working tree.`);
      if (!headId(r)) return fatal(`your current branch '${r.branch}' does not have any commits yet`);
      const n = Number(after('-n') ?? rest.find((a) => /^-\d+$/.test(a))?.slice(1) ?? Infinity);
      const all = history(r, from?.id ?? headId(r)).slice(0, n);
      return ok(all.map((c, i) => (flag('--oneline') ? `${short(c.id)}${labels(r, c.id)} ${c.message.split('\n')[0]}` : `${entry(r, c)}${flag('--stat') && c.parents.length < 2 ? `\n\n${stat(tally(c.parents[0] ? r.commits[c.parents[0]]!.tree : {}, c.tree)).filter((l) => !/^ (create|delete|mode) /.test(l)).join('\n')}` : ''}${i < all.length - 1 ? '\n' : ''}`)).join('\n'));
    }
    case 'show': {
      const c = find(r, plain[0] ?? 'HEAD');
      if (!c) return fatal(`ambiguous argument '${plain[0] ?? 'HEAD'}': unknown revision or path not in the working tree.`);
      return ok(`${entry(r, c)}\n\n${fullDiff(c.parents[0] ? r.commits[c.parents[0]]!.tree : {}, c.tree)}`.trimEnd());
    }
    case 'diff': {
      const revs = plain.flatMap((a) => a.split('..')).map((a) => (a ? find(r, a) : undefined)).filter((c) => c !== undefined);
      const files = plain.filter((a) => a.split('..').every((x) => !find(r, x))).map((a) => inside(w, r, a) ?? a);
      const all = now();
      const tracked = Object.fromEntries(Object.entries(all).filter(([p]) => r.index[p]));
      const [a, b] = revs.length > 1 ? [revs[0]!.tree, revs[1]!.tree] : flag('--staged', '--cached') ? [revs[0]?.tree ?? headTree(r), r.index] : revs.length ? [revs[0]!.tree, tracked] : [r.index, tracked];
      if (flag('--stat')) { const t = tally(a, b); return ok(t.length ? stat(t).filter((l) => !/^ (create|delete|mode) /.test(l)).join('\n') : ''); }
      return ok(fullDiff(a, b, files));
    }
    case 'restore': {
      const source = flag('--staged') ? headTree(r) : r.index;
      const { found, missing } = paths(plain, flag('--staged') ? { ...source, ...r.index } : source);
      if (!plain.length) return fatal('you must specify path(s) to restore');
      if (missing !== undefined) return bad(`error: pathspec '${missing}' did not match any file(s) known to git`, 1);
      for (const p of found) if (flag('--staged')) { if (source[p]) r.index[p] = source[p]!; else delete r.index[p]; } else putFile(w, r, p, source[p]);
      return ok();
    }
    case 'rm': {
      const { found, missing } = paths(plain, r.index);
      if (missing !== undefined || !plain.length) return fatal(plain.length ? `pathspec '${missing}' did not match any files` : 'No pathspec was given. Which files should I remove?');
      const all = now();
      const local = flag('--cached', '-f', '--force') ? [] : found.filter((p) => all[p] && !same(all[p], r.index[p]));
      const staged = flag('--cached', '-f', '--force') ? [] : found.filter((p) => !local.includes(p) && !same(r.index[p], headTree(r)[p]));
      for (const [bunch, what2] of [[staged, 'changes staged in the index'], [local, 'local modifications']] as const) if (bunch.length) return bad(`error: the following file${bunch.length === 1 ? ' has' : 's have'} ${what2}:\n${bunch.map((p) => `    ${p}`).join('\n')}\n(use --cached to keep the file, or -f to force removal)`, 1);
      for (const p of found) { delete r.index[p]; if (!flag('--cached')) putFile(w, r, p, undefined); }
      return ok(found.map((p) => `rm '${p}'`).join('\n'));
    }
    case 'branch': {
      if (flag('--show-current')) return ok(r.branch);
      if (flag('-d', '-D', '--delete')) {
        const n = plain[0] ?? '';
        if (!r.branches[n]) return bad(`error: branch '${n}' not found`, 1);
        if (n === r.branch) return bad(`error: cannot delete branch '${n}' used by worktree at '${r.root}'`, 1);
        if (!flag('-D') && !history(r, headId(r)).some((c) => c.id === r.branches[n])) return bad(`error: the branch '${n}' is not fully merged`, 1);
        const id = r.branches[n]!;
        delete r.branches[n]; delete r.follows[n];
        return ok(`Deleted branch ${n} (was ${short(id)}).`);
      }
      if (flag('-m', '-M')) { const n = plain.at(-1)!; if (headId(r)) { r.branches[n] = r.branches[r.branch]!; if (n !== r.branch) delete r.branches[r.branch]; } r.branch = n; return ok(); }
      if (plain[0]) { if (r.branches[plain[0]]) return fatal(`a branch named '${plain[0]}' already exists`); const c = find(r, plain[1] ?? 'HEAD'); if (!c) return fatal(`not a valid object name: '${plain[1] ?? r.branch}'`); r.branches[plain[0]] = c.id; return ok(); }
      return ok(Object.keys(r.branches).sort().map((b) => `${b === r.branch ? '*' : ' '} ${b}`).join('\n'));
    }
    case 'switch': case 'checkout': {
      const fresh = flag('-c', '-b', '--create');
      const n = plain[0];
      if (!n) return fatal('missing branch or commit argument');
      if (fresh) { if (r.branches[n]) return fatal(`a branch named '${n}' already exists`); if (headId(r)) r.branches[n] = headId(r)!; r.branch = n; return bad(`Switched to a new branch '${n}'`, 0); }
      if (!r.branches[n]) return what === 'switch' ? fatal(`invalid reference: ${n}`) : bad(`error: pathspec '${n}' did not match any file(s) known to git`, 1);
      if (n === r.branch) return bad(`Already on '${n}'`, 0);
      const [from, to, all] = [headTree(r), r.commits[r.branches[n]!]!.tree, now()];
      const moving = differ(from, to);
      const lost = moving.filter((p) => !same(r.index[p], from[p]) || (r.index[p] && !same(all[p], r.index[p])));
      if (lost.length) return bad(`error: Your local changes to the following files would be overwritten by checkout:\n${lost.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you switch branches.\nAborting`, 1);
      for (const p of moving) { putFile(w, r, p, to[p]); if (to[p]) r.index[p] = to[p]!; else delete r.index[p]; }
      r.branch = n;
      const kept = [...new Set([...differ(to, r.index), ...Object.keys(r.index).filter((p) => !same(r.index[p], now()[p]))])].sort().map((p) => `${!to[p] ? 'A' : now()[p] ? 'M' : 'D'}\t${p}`);
      return { out: [...kept, ...against(r)].join('\n').trimEnd(), err: `Switched to branch '${n}'`, code: 0 };
    }
    case 'merge': {
      const other = plain[0] ? find(r, plain[0]) : undefined;
      if (!other) return bad(`merge: ${plain[0] ?? ''} - not something we can merge`, 1);
      const mine = find(r, 'HEAD')!;
      const reach = history(r, mine.id).map((c) => c.id);
      if (reach.includes(other.id)) return ok('Already up to date.');
      const base = history(r, other.id).find((c) => reach.includes(c.id));
      const all = now();
      const moving = differ(mine.tree, other.tree).filter((p) => !same(base?.tree[p], other.tree[p]));
      const dirty = moving.filter((p) => r.index[p] && !same(all[p], mine.tree[p]));
      if (dirty.length) return bad(`error: Your local changes to the following files would be overwritten by merge:\n${dirty.map((p) => `\t${p}`).join('\n')}\nPlease commit your changes or stash them before you merge.\nAborting`, 1);
      const both = moving.filter((p) => !same(base?.tree[p], mine.tree[p]));
      if (both.length) return bad(`(practice computer) Both branches changed ${both.join(', ')}. The real Git would write both versions into the file and ask you to choose. Here the merge stops, and nothing has changed.`, 1);
      const fast = base?.id === mine.id;
      const tree = fast ? other.tree : Object.fromEntries(names(mine.tree, other.tree).flatMap((p) => { const b = moving.includes(p) ? other.tree[p] : mine.tree[p]; return b ? [[p, b]] : []; }));
      for (const p of moving) { putFile(w, r, p, other.tree[p]); if (other.tree[p]) r.index[p] = other.tree[p]!; else delete r.index[p]; }
      const t = tally(mine.tree, tree);
      if (fast) { r.branches[r.branch] = other.id; return ok([`Updating ${short(mine.id)}..${short(other.id)}`, 'Fast-forward', ...stat(t)].join('\n')); }
      commit(r, { parents: [mine.id, other.id], message: after('-m') ?? `Merge branch '${plain[0]}'${r.branch === 'main' || r.branch === 'master' ? '' : ` into ${r.branch}`}`, who: `${config(w, r, 'user.name')} <${config(w, r, 'user.email')}>`, at: clockDate(w), tree });
      return ok(["Merge made by the 'ort' strategy.", ...stat(t)].join('\n'));
    }
    case 'remote': {
      if (plain[0] === 'add') { if (!plain[2]) return bad('usage: git remote add <name> <url>', 129); if (r.remotes[plain[1]!]) return bad(`error: remote ${plain[1]} already exists.`, 3); r.remotes[plain[1]!] = { url: plain[2], branches: {} }; return ok(); }
      if (plain[0] === 'remove' || plain[0] === 'rm') { if (!r.remotes[plain[1] ?? '']) return bad(`error: No such remote: '${plain[1]}'`, 2); delete r.remotes[plain[1]!]; return ok(); }
      return ok(Object.entries(r.remotes).flatMap(([n, x]) => (flag('-v') ? [`${n}\t${x.url} (fetch)`, `${n}\t${x.url} (push)`] : [n])).join('\n'));
    }
    case 'push': {
      const up = r.follows[r.branch];
      const name = plain[0] ?? up?.split('/')[0] ?? 'origin';
      const branch = plain[1] ?? r.branch;
      if (!plain.length && !up) return Object.keys(r.remotes).length ? fatal(`The current branch ${r.branch} has no upstream branch.\nTo push the current branch and set the remote as upstream, use\n\n    git push --set-upstream origin ${r.branch}\n\nTo have this happen automatically for branches without a tracking\nupstream, see 'push.autoSetupRemote' in 'git help config'.\n`) : fatal('No configured push destination.\nEither specify the URL from the command-line or configure a remote repository using\n\n    git remote add <name> <url>\n\nand then push using the remote name\n\n    git push <name>\n');
      const there = r.remotes[name];
      if (!there) return fatal(`'${name}' does not appear to be a git repository\nfatal: Could not read from remote repository.\n\nPlease make sure you have the correct access rights\nand the repository exists.`);
      const id = r.branches[branch];
      if (!id) return bad(`error: src refspec ${branch} does not match any\nerror: failed to push some refs to '${there.url}'`, 1);
      const known = new Set(Object.values(there.branches).flatMap((c) => history(r, c).map((x) => x.id)));
      const fresh = history(r, id).filter((c) => !known.has(c.id));
      for (const c of fresh) for (const [p, b] of Object.entries(c.tree)) { const line = b.text.split('\n').findIndex((l) => keys.test(l)); if (line >= 0) return bad(`remote: error: GH013: Repository rule violations found for refs/heads/${branch}.\nremote:\nremote: - GITHUB PUSH PROTECTION\nremote:   Resolve the following violations before pushing again\nremote:\nremote:   - Push cannot contain secrets\nremote:\nremote:     (?) Learn how to resolve a blocked push\nremote:\nremote:       —— API key ———————————————————————————————\nremote:         locations:\nremote:           - commit: ${c.id}\nremote:             path: ${p}:${line + 1}\n\nTo ${there.url}\n ! [remote rejected] ${branch} -> ${branch} (push declined due to repository rule violations)\nerror: failed to push some refs to '${there.url}'`, 1); }
      const old = there.branches[branch];
      const track = flag('-u', '--set-upstream') ? [`branch '${branch}' set up to track '${name}/${branch}'.`] : [];
      if (track.length) r.follows[branch] = `${name}/${branch}`;
      if (old === id) return ok(['Everything up-to-date', ...track].join('\n'));
      const force = old !== undefined && !history(r, id).some((c) => c.id === old);
      if (force && !flag('--force', '-f', '--force-with-lease')) return bad(`To ${there.url}\n ! [rejected]        ${branch} -> ${branch} (non-fast-forward)\nerror: failed to push some refs to '${there.url}'\nhint: Updates were rejected because the tip of your current branch is behind\nhint: its remote counterpart.`, 1);
      there.branches[branch] = id;
      return bad([`To ${there.url}`, old ? ` ${force ? '+' : ' '} ${short(old)}${force ? '...' : '..'}${short(id)}  ${branch} -> ${branch}${force ? ' (forced update)' : ''}` : ` * [new branch]      ${branch} -> ${branch}`, ...track].join('\n'), 0);
    }
    case 'pull': case 'fetch': return ok(what === 'pull' ? 'Already up to date.' : '');
    default: return bad(`git: '${what}' is not a git command that this practice computer knows. See 'git help'.`, 1);
  }
}

export const gitCommands: Record<string, Cmd> = { git: { group: 'scripts', help: 'Keep every version of your work: git init, status, add, commit, log, diff', run: (args, w) => run(args, w) } };
