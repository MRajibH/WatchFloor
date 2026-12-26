import type { DirNode, FileNode, FsNode, World } from './types.ts';

type Opts = { owner?: string; group?: string; mode?: number; time?: string; size?: number };
const meta = (o: Opts, mode: number) => ({ owner: o.owner ?? 'root', group: o.group ?? o.owner ?? 'root', mode: o.mode ?? mode, time: o.time ?? 'Jan 11 08:00' });
export const file = (content: string, o: Opts = {}): FileNode => ({ type: 'file', content, ...meta(o, 0o644), ...(o.size ? { size: o.size } : {}) });
export const dir = (children: Record<string, FsNode>, o: Opts = {}): DirNode => ({ type: 'dir', children, ...meta(o, 0o755) });

export function resolve(w: World, path: string): string {
  const full = path === '~' || path.startsWith('~/') ? w.home + path.slice(1) : path.startsWith('/') ? path : `${w.cwd}/${path}`;
  const out: string[] = [];
  for (const part of full.split('/')) {
    if (!part || part === '.') continue;
    if (part === '..') out.pop();
    else out.push(part);
  }
  return `/${out.join('/')}`;
}

/** 4 read, 2 write, 1 run. The first group that matches you decides: owner, then group, then others. */
export function can(w: World, node: FsNode, bit: 4 | 2 | 1): boolean {
  if (w.user === 'root') return bit !== 1 || node.type === 'dir' || (node.mode & 0o111) > 0;
  const shift = node.owner === w.user ? 6 : w.groups.includes(node.group) ? 3 : 0;
  return ((node.mode >> shift) & bit) > 0;
}

export type Found = { node: FsNode } | { error: 'No such file or directory' | 'Permission denied' | 'Not a directory' };

export function lookup(w: World, path: string): Found {
  let node: FsNode = w.root;
  for (const part of resolve(w, path).split('/').filter(Boolean)) {
    if (node.type !== 'dir') return { error: 'Not a directory' };
    if (!can(w, node, 1)) return { error: 'Permission denied' };
    const next: FsNode | undefined = Object.hasOwn(node.children, part) ? node.children[part] : undefined;
    if (!next) return { error: 'No such file or directory' };
    node = next;
  }
  return { node };
}

export function parent(w: World, path: string): { dir: DirNode; name: string } | { error: string } {
  const full = resolve(w, path);
  const at = full.lastIndexOf('/');
  const found = lookup(w, full.slice(0, at) || '/');
  if ('error' in found) return found;
  if (found.node.type !== 'dir') return { error: 'Not a directory' };
  return { dir: found.node, name: full.slice(at + 1) };
}

export const modeText = (node: FsNode): string => {
  const bits = [...'rwxrwxrwx'].map((c, i) => ((node.mode >> (8 - i)) & 1 ? c : '-'));
  if (node.mode & 0o4000) bits[2] = bits[2] === 'x' ? 's' : 'S';
  if (node.mode & 0o1000) bits[8] = bits[8] === 'x' ? 't' : 'T';
  return (node.type === 'dir' ? 'd' : '-') + bits.join('');
};
export const sizeOf = (node: FsNode): number => (node.type === 'dir' ? 4096 : (node.size ?? new TextEncoder().encode(node.content).length));

/** Follows chmod's own rules for 640 and for u+x,go-w. Returns null if it cannot be read. */
export function newMode(old: number, spec: string): number | null {
  if (/^[0-7]{3,4}$/.test(spec)) return parseInt(spec, 8);
  let mode = old;
  for (const part of spec.split(',')) {
    const m = /^([ugoa]*)([+=-])([rwx]*)$/.exec(part);
    if (!m) return null;
    const who = m[1] && !m[1].includes('a') ? m[1] : 'ugo';
    const bits = [...m[3]!].reduce((n, c) => n | { r: 4, w: 2, x: 1 }[c as 'r' | 'w' | 'x'], 0);
    for (const u of who) {
      const shift = { u: 6, g: 3, o: 0 }[u as 'u' | 'g' | 'o'];
      if (m[2] === '=') mode &= ~(7 << shift);
      if (m[2] === '-') mode &= ~(bits << shift);
      else mode |= bits << shift;
    }
  }
  return mode;
}
