import type { Ace, Item, PsWorld } from './types.ts';

/** Files and the registry are one kind of tree here, with a drive at the top of each. */
export const folder = (children: Record<string, Item> = {}, more: Partial<Item> = {}): Item => ({ kind: 'dir', name: '', time: '2027-01-11 08:14', children: named(children), ...more });
export const file = (content = '', more: Partial<Item> = {}): Item => ({ kind: 'file', name: '', time: '2027-01-11 08:14', content, ...more });
export const key = (values: Record<string, string | number> = {}, children: Record<string, Item> = {}): Item => ({ kind: 'key', name: '', time: '2027-01-11 08:14', values, children: named(children) });
export function named(children: Record<string, Item>): Record<string, Item> { for (const [n, c] of Object.entries(children)) c.name = n; return children; }

const hives: Record<string, string> = { hkey_local_machine: 'HKLM', hkey_current_user: 'HKCU' };
export const hiveOf = (drive: string) => (drive === 'HKLM' ? 'HKEY_LOCAL_MACHINE' : 'HKEY_CURRENT_USER');

/** The full path of what was typed, seen from the current folder. */
export function resolve(w: PsWorld, typed: string): string {
  let p = typed.replace(/\//g, '\\').replace(/^Microsoft\.PowerShell\.Core\\(?:FileSystem|Registry)::/i, '').replace(/^Registry::/i, '');
  if (p === '~' || p.startsWith('~\\')) p = w.home + p.slice(1);
  const hive = hives[p.split('\\')[0]!.toLowerCase()];
  if (hive) p = `${hive}:${p.slice(p.split('\\')[0]!.length) || '\\'}`;
  const m = /^([A-Za-z]+):(.*)$/.exec(p);
  const here = /^([A-Za-z]+):\\?(.*)$/.exec(w.cwd)!;
  const drive = (m?.[1] ?? here[1]!).toUpperCase();
  const start = m ? '' : p.startsWith('\\') ? '' : here[2]!;
  const out: string[] = [];
  for (const part of `${start}\\${m ? m[2] : p}`.split('\\')) { if (part === '..') out.pop(); else if (part && part !== '.') out.push(part); }
  return `${drive}:\\${out.join('\\')}`;
}
const parts = (abs: string): [string, string[]] => { const m = /^([A-Z]+):\\(.*)$/.exec(abs)!; return [m[1]!, m[2]!.split('\\').filter(Boolean)]; };
export const child = (i: Item, name: string): Item | undefined => Object.values(i.children ?? {}).find((c) => c.name.toLowerCase() === name.toLowerCase());

export function itemAt(w: PsWorld, abs: string): Item | null {
  const [drive, names] = parts(abs);
  let at: Item | undefined = w.drives[drive];
  for (const n of names) at = at && child(at, n);
  return at ?? null;
}
/** The same path, written with the capitals the disk uses. */
export function realPath(w: PsWorld, abs: string): string {
  const [drive, names] = parts(abs);
  let at: Item | undefined = w.drives[drive];
  return `${drive}:\\${names.map((n) => { at = at && child(at, n); return at?.name ?? n; }).join('\\')}`;
}
export const join = (dir: string, name: string) => (dir.endsWith('\\') ? dir + name : `${dir}\\${name}`);
export const parentOf = (abs: string) => { const [drive, names] = parts(abs); return `${drive}:\\${names.slice(0, -1).join('\\')}`; };
export const leaf = (abs: string) => parts(abs)[1].at(-1) ?? abs;

/** Everything that fits a path with * and ? in it. */
export function glob(w: PsWorld, abs: string): string[] {
  const [drive, names] = parts(abs);
  if (!w.drives[drive]) return [];
  let found: [string, Item][] = [[`${drive}:\\`, w.drives[drive]]];
  for (const n of names) {
    const re = new RegExp(`^${n.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, 'i');
    found = found.flatMap(([p, i]) => Object.values(i.children ?? {}).filter((c) => re.test(c.name) && (/[*?]/.test(n) ? !c.hidden : true)).map((c): [string, Item] => [join(p, c.name), c]));
  }
  return found.map(([p]) => p);
}
export function put(w: PsWorld, abs: string, item: Item): boolean {
  const dir = itemAt(w, parentOf(abs));
  if (!dir?.children) return false;
  const old = child(dir, leaf(abs));
  if (old) delete dir.children[old.name];
  item.name = old?.name ?? leaf(abs);
  dir.children[item.name] = item;
  return true;
}
export function drop(w: PsWorld, abs: string) { const dir = itemAt(w, parentOf(abs)); const it = dir && child(dir, leaf(abs)); if (it) delete dir!.children![it.name]; }

/** Who may do what here: rights set on this item first, then what it inherits from the folders above. */
export function access(w: PsWorld, abs: string): Ace[] {
  const [drive, names] = parts(abs);
  const chain: Item[] = [w.drives[drive]!];
  for (const n of names) chain.push(child(chain.at(-1)!, n)!);
  const out: Ace[] = [];
  for (let i = chain.length - 1; i >= 0; i--) {
    out.push(...(chain[i]!.acl ?? []).map((a) => (i === chain.length - 1 ? { ...a } : { ...a, inherited: true })));
    if (chain[i]!.closed) break;
  }
  return out.sort((a, b) => Number(a.inherited ?? false) - Number(b.inherited ?? false) || Number(b.deny ?? false) - Number(a.deny ?? false));
}
export const ownerOf = (w: PsWorld, abs: string): string => { for (let p = abs; ; p = parentOf(p)) { const o = itemAt(w, p)?.owner; if (o) return o; if (/:\\$/.test(p)) return 'BUILTIN\\Administrators'; } };
export const sizeOf = (i: Item) => i.size ?? new TextEncoder().encode(i.content ?? '').length;
