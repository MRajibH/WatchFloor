import { sha256 } from '../sha256.ts';
import { render } from './format.ts';
import type { Cmd, Ctx } from './run.ts';
import { access, drop, file, folder, glob, hiveOf, itemAt, join, key, leaf, ownerOf, parentOf, put, realPath, resolve, sizeOf } from './tree.ts';
import { type Ace, type Item, Obj, PsError, type PsWorld, type Value, choice } from './types.ts';
import { at, listOf, member, text, wildcard } from './values.ts';

const isKey = (abs: string) => /^HK(LM|CU):/.test(abs);
const missing = (p: string) => new PsError(`Cannot find path '${p}' because it does not exist.`);
const now = (w: PsWorld) => w.now;
const rightsText: Record<Ace['rights'], string> = { F: 'FullControl', M: 'Modify, Synchronize', RX: 'ReadAndExecute, Synchronize', R: 'Read, Synchronize', W: 'Write, Synchronize' };

export function entry(w: PsWorld, abs: string): Obj {
  const i = itemAt(w, abs)!;
  const path = realPath(w, abs);
  if (i.kind === 'key') {
    const long = path.replace(/^HK\w\w:/, hiveOf(path.slice(0, 4)));
    return new Obj('Microsoft.Win32.RegistryKey', { Name: long, PSChildName: i.name || long, Property: Object.keys(i.values ?? {}), SubKeyCount: Object.keys(i.children ?? {}).length, ValueCount: Object.keys(i.values ?? {}).length, PSPath: `Microsoft.PowerShell.Core\\Registry::${long}`, PSParentPath: long.split('\\').slice(0, -1).join('\\') || long }, long, path);
  }
  const dot = i.name.lastIndexOf('.');
  const dir = i.kind === 'dir';
  return new Obj(dir ? 'System.IO.DirectoryInfo' : 'System.IO.FileInfo', {
    Mode: `${dir ? 'd' : '-'}${dir ? '-' : 'a'}-${i.hidden ? 'h' : '-'}--`, Name: i.name || path, FullName: path, LastWriteTime: at(i.time), CreationTime: at(i.time), Length: dir ? null : sizeOf(i), Extension: dir || dot < 0 ? '' : i.name.slice(dot), BaseName: dir || dot < 0 ? i.name : i.name.slice(0, dot), DirectoryName: /:\\$/.test(path) ? path : parentOf(path), Attributes: `${i.hidden ? 'Hidden, ' : ''}${dir ? 'Directory' : 'Archive'}`, PSIsContainer: dir,
  }, i.name, path);
}
/** The paths a command was given, by name, by pattern, or through the pipe. */
function targets(c: Ctx, name = 'Path', must = true): string[] {
  const typed = c.has(name) ? listOf(c.raw(name)) : c.input;
  const out: string[] = [];
  for (const t of typed) {
    const p = t instanceof Obj ? text(typeof t.from === 'string' ? t.from : (member(t, 'FullName') ?? member(t, 'Path') ?? t)) : text(t);
    const abs = resolve(c.w, p);
    if (/[*?]/.test(p)) { out.push(...glob(c.w, abs)); continue; }
    if (itemAt(c.w, abs)) out.push(realPath(c.w, abs)); else if (must) c.error(missing(abs).message);
  }
  return out;
}
const write = (c: Ctx, typed: string, content: string, add = false) => {
  if (!typed) throw new PsError('Cannot bind argument to parameter \'Path\' because it is an empty string.');
  const abs = resolve(c.w, typed);
  const old = itemAt(c.w, abs);
  if (old && old.kind !== 'file') throw new PsError(`Access to the path '${abs}' is denied.`);
  if (old) { old.content = (add ? (old.content ?? '') : '') + content; old.time = now(c.w); delete old.size; } else if (!put(c.w, abs, file(content, { time: now(c.w) }))) throw new PsError(`Could not find a part of the path '${abs}'.`);
};
const lines = (v: Value[]) => v.flatMap((x) => listOf(x)).map((x) => `${text(x)}\n`).join('');
/** Two different files must never share a fingerprint, so programs without content are hashed by name and size. */
export const hashOf = (w: PsWorld, abs: string): string => { const i = itemAt(w, abs)!; return sha256(i.content || `${i.name}:${sizeOf(i)}:${i.signer ?? ''}`).toUpperCase(); };
const copy = (i: Item): Item => structuredClone(i);
const valuesOf = (w: PsWorld, abs: string, only?: string[]) => {
  const i = itemAt(w, abs)!;
  const path = realPath(w, abs);
  const long = path.replace(/^HK\w\w:/, hiveOf(path.slice(0, 4)));
  const want = only?.length ? only.map(wildcard) : null;
  return new Obj('PSCustomObject', { ...Object.fromEntries(Object.entries(i.values ?? {}).filter(([k]) => !want || want.some((x) => x.test(k)))), PSPath: `Microsoft.PowerShell.Core\\Registry::${long}`, PSParentPath: `Microsoft.PowerShell.Core\\Registry::${long.split('\\').slice(0, -1).join('\\')}`, PSChildName: i.name, PSDrive: path.slice(0, 4), PSProvider: 'Microsoft.PowerShell.Core\\Registry' }, undefined, path);
};
const makeKeys = (w: PsWorld, abs: string) => { if (itemAt(w, abs)) return; makeKeys(w, parentOf(abs)); put(w, abs, isKey(abs) ? key() : folder({}, { time: now(w) })); };

export const fileCommands: Record<string, Cmd> = {
  'Get-ChildItem': {
    params: 'Path:0 Filter:1 Recurse? Force? File? Directory? Hidden? Include Exclude Name? Depth', help: 'Lists what is in a folder or in a registry key', example: 'Get-ChildItem C:\\Users -Directory',
    run: (c) => {
      const from = c.has('Path') ? targets(c) : c.input.length ? targets(c) : [c.w.cwd];
      const star = /[*?]/.test(c.str('Path'));
      const f = wildcard(c.str('Filter', '*'));
      const inc = c.strs('Include').map(wildcard);
      const exc = c.strs('Exclude').map(wildcard);
      const out: string[] = [];
      const add = (p: string) => { const i = itemAt(c.w, p)!; if ((i.hidden && !c.has('Force') && !c.has('Hidden')) || (c.has('Hidden') && !i.hidden) || (c.has('File') && i.kind !== 'file') || (c.has('Directory') && i.kind !== 'dir') || !f.test(i.name) || (inc.length && !inc.some((x) => x.test(i.name))) || exc.some((x) => x.test(i.name))) return; out.push(p); };
      const depth = c.has('Depth') ? c.num('Depth') : c.has('Recurse') ? 40 : 0;
      const walk = (p: string, d: number) => {
        const kids = Object.values(itemAt(c.w, p)?.children ?? {}).sort((a, b) => Number(a.kind === 'file') - Number(b.kind === 'file') || a.name.localeCompare(b.name, 'en'));
        for (const k of kids) add(join(p, k.name));
        if (d > 0) for (const k of kids) if (k.children && (!k.hidden || c.has('Force'))) walk(join(p, k.name), d - 1);
      };
      for (const p of from) { const i = itemAt(c.w, p)!; if (i.kind === 'file' || (star && !c.has('Recurse'))) add(p); else walk(p, depth); }
      return out.map((p) => (c.has('Name') ? leaf(p) : entry(c.w, p)));
    },
  },
  'Get-Item': { params: 'Path:0 Force?', help: 'Shows one file, folder, or registry key', run: (c) => targets(c).map((p) => entry(c.w, p)) },
  'Set-Location': { params: 'Path:0', help: 'Goes to another folder, or into the registry', example: 'Set-Location HKLM:\\SOFTWARE', run: (c) => { const abs = resolve(c.w, c.str('Path') || c.w.home); const i = itemAt(c.w, abs); if (!i) throw missing(abs); if (i.kind === 'file') throw new PsError(`Cannot find path '${abs}' because it is a file.`); c.w.cwd = realPath(c.w, abs); } },
  'Get-Location': { params: '', help: 'Says where you are', run: (c) => new Obj('System.Management.Automation.PathInfo', { Path: c.w.cwd }) },
  'Get-Content': {
    params: 'Path:0 TotalCount Head First Tail Raw? Encoding Stream Wait?', help: 'Shows what is in a text file', example: 'Get-Content notes.txt -Tail 5',
    run: (c) => {
      const out: string[] = [];
      for (const p of targets(c)) {
        const i = itemAt(c.w, p)!;
        if (i.kind !== 'file') { c.error(`Access to the path '${p}' is denied.`); continue; }
        if (c.has('Raw')) { out.push(i.content ?? ''); continue; }
        let l = (i.content ?? '').replace(/\r?\n$/, '').split(/\r?\n/);
        const first = c.has('TotalCount') ? c.num('TotalCount') : c.has('Head') ? c.num('Head') : c.has('First') ? c.num('First') : null;
        if (first !== null) l = l.slice(0, first);
        if (c.has('Tail')) l = l.slice(-c.num('Tail'));
        out.push(...l);
      }
      return c.has('Raw') && out.length === 1 ? out[0]! : out;
    },
  },
  'Set-Content': { params: 'Path:0 Value:1 Encoding Force?', help: 'Writes text into a file, and replaces what was there', run: (c) => write(c, c.str('Path'), lines(c.has('Value') ? listOf(c.raw('Value')) : c.input)) },
  'Add-Content': { params: 'Path:0 Value:1 Encoding', help: 'Adds text at the end of a file', run: (c) => write(c, c.str('Path'), lines(c.has('Value') ? listOf(c.raw('Value')) : c.input), true) },
  'Out-File': { params: 'FilePath:0 Append? Encoding Width Force?', help: 'Saves what you would see on the screen', example: 'Get-Process | Out-File processes.txt', run: (c) => write(c, c.str('FilePath'), `${render(c.input)}\n`, c.has('Append')) },
  'New-Item': {
    params: 'Path:0 ItemType Name Value Force?', help: 'Makes a file, a folder, or a registry key', example: 'New-Item C:\\Evidence -ItemType Directory',
    run: (c) => {
      const abs = resolve(c.w, c.has('Name') ? `${c.str('Path', '.')}\\${c.str('Name')}` : c.str('Path'));
      const old = itemAt(c.w, abs);
      const kind = c.str('ItemType', 'File').toLowerCase();
      if (old && !c.has('Force')) throw new PsError(isKey(abs) ? 'A key in this path already exists.' : `An item with the specified name ${abs} already exists.`);
      if (old && (old.kind !== 'file' || isKey(abs))) return entry(c.w, abs);
      if (!itemAt(c.w, parentOf(abs))) { if (!c.has('Force')) throw new PsError(isKey(abs) ? 'The registry key at the specified path does not exist.' : `Could not find a part of the path '${abs}'.`); makeKeys(c.w, parentOf(abs)); }
      if (!c.should('Create File', abs)) return;
      put(c.w, abs, isKey(abs) ? key() : /^d/.test(kind) ? folder({}, { time: now(c.w) }) : file(c.str('Value'), { time: now(c.w) }));
      return entry(c.w, abs);
    },
  },
  'Remove-Item': {
    params: 'Path:0 Recurse? Force?', help: 'Deletes a file or a folder. It does not go to the recycle bin',
    run: (c) => { for (const p of targets(c)) { const i = itemAt(c.w, p)!; if (Object.keys(i.children ?? {}).length && !c.has('Recurse')) { c.error(`The item at ${p} has children and the Recurse parameter was not specified.`); continue; } const busy = c.w.procs.find((x) => x.path.toLowerCase() === p.toLowerCase()); if (busy) { c.error(`Cannot remove item ${p}: Access to the path '${leaf(p)}' is denied. The program is still running.`); continue; } if (c.should(i.kind === 'dir' ? 'Remove Directory' : 'Remove File', p)) drop(c.w, p); } },
  },
  'Copy-Item': { params: 'Path:0 Destination:1 Recurse? Force?', help: 'Copies a file or a folder', run: (c) => { for (const p of targets(c)) { const to = resolve(c.w, c.str('Destination')); const dir = itemAt(c.w, to); const abs = dir?.children ? join(to, leaf(p)) : to; const i = copy(itemAt(c.w, p)!); if (i.kind === 'dir' && !c.has('Recurse')) i.children = {}; if (!put(c.w, abs, i)) throw new PsError(`Could not find a part of the path '${abs}'.`); } } },
  'Move-Item': { params: 'Path:0 Destination:1 Force?', help: 'Moves a file or a folder', run: (c) => { for (const p of targets(c)) { const to = resolve(c.w, c.str('Destination')); const dir = itemAt(c.w, to); const abs = dir?.children ? join(to, leaf(p)) : to; const i = copy(itemAt(c.w, p)!); if (!put(c.w, abs, i)) throw new PsError(`Could not find a part of the path '${abs}'.`); drop(c.w, p); } } },
  'Rename-Item': { params: 'Path:0 NewName:1', help: 'Gives a file another name', run: (c) => { const p = targets(c)[0]; if (!p) return; const i = copy(itemAt(c.w, p)!); drop(c.w, p); put(c.w, join(parentOf(p), c.str('NewName')), i); } },
  'Test-Path': { params: 'Path:0 PathType', help: 'Says whether something exists', run: (c) => { const typed = c.has('Path') ? c.strs('Path') : c.input.map(text); return typed.map((t) => { const abs = resolve(c.w, t); const i = /[*?]/.test(t) ? glob(c.w, abs).length > 0 : itemAt(c.w, abs); return Boolean(i) && (!c.has('PathType') || typeof i === 'boolean' || (/^l/i.test(c.str('PathType')) ? i!.kind === 'file' : i!.kind !== 'file')); }); } },
  'Join-Path': { params: 'Path:0 ChildPath:1', help: 'Puts two parts of a path together', run: (c) => `${c.str('Path').replace(/\\$/, '')}\\${c.str('ChildPath').replace(/^\\/, '')}` },
  'Split-Path': { params: 'Path:0 Leaf? Parent?', help: 'Takes a path apart', run: (c) => { const p = c.has('Path') ? c.str('Path') : text(c.input[0]); return c.has('Leaf') ? p.split('\\').at(-1)! : p.split('\\').slice(0, -1).join('\\'); } },
  'Get-FileHash': {
    params: 'Path:0 Algorithm', help: 'Makes the fingerprint of a file', example: 'Get-FileHash setup.exe',
    run: (c) => { if (c.has('Algorithm') && !/^sha256$/i.test(c.str('Algorithm'))) throw new PsError('This practice computer only makes SHA256, which is also the normal choice.'); return targets(c).flatMap((p) => { if (itemAt(c.w, p)!.kind !== 'file') { c.error(`The path '${p}' is a folder.`); return []; } return [new Obj('Microsoft.PowerShell.Commands.FileHashInfo', { Algorithm: 'SHA256', Hash: hashOf(c.w, p), Path: p }, undefined, p)]; }); },
  },
  'Get-AuthenticodeSignature': {
    params: 'FilePath:0', help: 'Says who signed a program, and whether the signature is good', example: 'Get-AuthenticodeSignature C:\\Windows\\System32\\svchost.exe',
    run: (c) => targets(c, 'FilePath').filter((p) => itemAt(c.w, p)!.kind === 'file').map((p) => { const s = itemAt(c.w, p)!.signer; return new Obj('System.Management.Automation.Signature', { SignerCertificate: s ? `CN=${s}` : null, Status: s ? 'Valid' : 'NotSigned', StatusMessage: s ? 'Signature verified.' : 'The file is not digitally signed.', Path: p, DirectoryName: parentOf(p) }, undefined, p); }),
  },
  'Select-String': {
    params: 'Pattern:0 Path:1 SimpleMatch? CaseSensitive? NotMatch? List? Context Quiet?', help: 'Finds lines that contain a pattern, like grep', example: "Select-String 'error' C:\\Logs\\*.log",
    run: (c) => {
      const res = c.strs('Pattern').map((p) => new RegExp(c.has('SimpleMatch') ? p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : p, c.has('CaseSensitive') ? '' : 'i'));
      const hit = (l: string) => res.some((r) => r.test(l)) !== c.has('NotMatch');
      if (!c.has('Path') && !c.input.some((v) => v instanceof Obj && typeof v.from === 'string')) return c.input.flatMap((v) => (v instanceof Obj ? render([v]) : text(v)).split('\n')).filter((l) => l && hit(l)).map((l, i) => new Obj('Microsoft.PowerShell.Commands.MatchInfo', { Line: l, LineNumber: i + 1, Path: 'InputStream' }, l));
      return targets(c).filter((p) => itemAt(c.w, p)!.kind === 'file').flatMap((p) => (itemAt(c.w, p)!.content ?? '').replace(/\n$/, '').split(/\r?\n/).flatMap((l, i) => (hit(l) ? [new Obj('Microsoft.PowerShell.Commands.MatchInfo', { Line: l, LineNumber: i + 1, Path: p, Filename: leaf(p) }, `${p.startsWith(`${c.w.cwd}\\`) ? p.slice(c.w.cwd.length + 1) : p}:${i + 1}:${l}`)] : [])));
    },
  },
  'Get-ItemProperty': {
    params: 'Path:0 Name:1', help: 'Reads the values in a registry key', example: 'Get-ItemProperty HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run',
    run: (c) => targets(c).flatMap((p) => { if (!isKey(p)) return [entry(c.w, p)]; const want = c.strs('Name'); const v = itemAt(c.w, p)!.values ?? {}; if (want.length && !want.some((n) => Object.keys(v).some((k) => wildcard(n).test(k)))) { c.error(`Property ${want[0]} does not exist at path ${realPath(c.w, p).replace(/^HK\w\w:/, hiveOf(p.slice(0, 4)))}.`); return []; } return [valuesOf(c.w, p, want)]; }),
  },
  'Get-ItemPropertyValue': { params: 'Path:0 Name:1', help: 'Reads one registry value', run: (c) => targets(c).flatMap((p) => { const v = Object.entries(itemAt(c.w, p)!.values ?? {}).find(([k]) => k.toLowerCase() === c.str('Name').toLowerCase()); if (!v) { c.error(`Property ${c.str('Name')} does not exist at path ${p}.`); return []; } return [v[1]]; }) },
  'Set-ItemProperty': {
    params: 'Path:0 Name:1 Value:2 Type Force?', help: 'Changes a value in the registry', example: "Set-ItemProperty HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Lsa RunAsPPL 1",
    run: (c) => setValue(c),
  },
  'New-ItemProperty': {
    params: 'Path:0 Name:1 Value PropertyType Force?', help: 'Adds a value to a registry key',
    run: (c) => { const p = resolve(c.w, c.str('Path')); const i = itemAt(c.w, p); if (i && !c.has('Force') && Object.keys(i.values ?? {}).some((k) => k.toLowerCase() === c.str('Name').toLowerCase())) throw new PsError('The property already exists.'); setValue(c); return valuesOf(c.w, p, [c.str('Name')]); },
  },
  'Remove-ItemProperty': { params: 'Path:0 Name:1 Force?', help: 'Deletes a value from the registry', run: (c) => { const p = resolve(c.w, c.str('Path')); const i = itemAt(c.w, p); if (!i) throw missing(p); for (const n of c.strs('Name')) { const k = Object.keys(i.values ?? {}).find((x) => x.toLowerCase() === n.toLowerCase()); if (!k) c.error(`Property ${n} does not exist at path ${p}.`); else if (c.should('Remove Property', `Item: ${p} Property: ${k}`)) delete i.values![k]; } } },
  'Get-Acl': {
    params: 'Path:0', help: 'Shows who may do what with a file or a folder', example: '(Get-Acl D:\\Shares).Access',
    run: (c) => (c.has('Path') || c.input.length ? targets(c) : [c.w.cwd]).map((p) => {
      const rows = access(c.w, p);
      return new Obj('System.Security.AccessControl.DirectorySecurity', {
        Path: `Microsoft.PowerShell.Core\\FileSystem::${realPath(c.w, p)}`, Owner: ownerOf(c.w, p), DirectoryName: parentOf(p), AreAccessRulesProtected: Boolean(itemAt(c.w, p)!.closed),
        Access: rows.map((a) => new Obj('System.Security.AccessControl.FileSystemAccessRule', { FileSystemRights: choice(rightsText[a.rights], { F: 2032127, M: 1245631, RX: 1179817, R: 1179785, W: 1048854 }[a.rights]), AccessControlType: choice(a.deny ? 'Deny' : 'Allow', a.deny ? 1 : 0), IdentityReference: a.who, IsInherited: a.inherited ?? false, InheritanceFlags: itemAt(c.w, p)!.kind === 'dir' ? 'ContainerInherit, ObjectInherit' : 'None', PropagationFlags: 'None' }, `${a.who} ${a.deny ? 'Deny' : 'Allow'}`)),
        AccessToString: rows.map((a) => `${a.who} ${a.deny ? 'Deny' : 'Allow'}  ${rightsText[a.rights]}`).join('\n'),
      }, undefined, p);
    }),
  },
  icacls: { params: '', help: 'Shows and changes rights on files and folders', example: 'icacls D:\\Shares\\Personnel', run: (c) => icacls(c) },
};
function setValue(c: Ctx) {
  const p = resolve(c.w, c.str('Path'));
  const i = itemAt(c.w, p);
  if (!i) throw missing(p);
  if (!isKey(p)) throw new PsError('This practice computer changes registry values only.');
  if (/^HKLM/.test(p)) c.admin();
  const name = c.str('Name');
  const old = Object.keys(i.values ?? {}).find((k) => k.toLowerCase() === name.toLowerCase()) ?? name;
  const v = c.raw('Value');
  if (!c.should('Set Property', `Item: ${p} Property: ${old}`)) return;
  (i.values ??= {})[old] = typeof v === 'number' || (/^(d|q)word$/i.test(c.str('Type') || c.str('PropertyType')) && !Number.isNaN(Number(text(v)))) ? Number(text(v)) : text(v);
  // Some settings are read only when Windows starts.
  if (/\\Control\\Lsa$/i.test(p) && /^RunAsPPL$/i.test(old) && !c.w.settings.pending.includes('lsa')) c.w.settings.pending.push('lsa');
}

const kind = /^(?:\((?:OI|CI|IO|NP|I)\))*\(?(F|M|RX|R|W)\)?$/i;
function icacls(c: Ctx): Value {
  const [path, ...rest] = listOf(c.raw('rest')).map(text);
  if (!path) return 'ICACLS name [/grant Sid:perm] [/remove:g Sid] [/inheritance:e|d|r] [/save file] [/T]\n\nExample: icacls D:\\Shares\\Personnel';
  const abs = resolve(c.w, path);
  const i = itemAt(c.w, abs);
  if (!i) throw new PsError(`${path}: The system cannot find the file specified.\nSuccessfully processed 0 files; Failed processing 1 files`);
  const deep = rest.some((r) => /^\/t$/i.test(r));
  const all: [string, Item][] = [[realPath(c.w, abs), i]];
  if (deep) { const walk = (p: string, x: Item) => { for (const k of Object.values(x.children ?? {})) { all.push([join(p, k.name), k]); walk(join(p, k.name), k); } }; walk(realPath(c.w, abs), i); }
  const done = `Successfully processed ${all.length} files; Failed processing 0 files`;
  const name = (n: string) => { const full = known(c.w, n); if (!full) throw new PsError(`${n}: No mapping between account names and security IDs was done.\nSuccessfully processed 0 files; Failed processing 1 files`); return full; };
  let changed = false;
  let out = '';
  for (let k = 0; k < rest.length; k++) {
    const r = rest[k]!.toLowerCase();
    const take = () => { const v = rest[++k]; if (!v) throw new PsError(`Invalid parameter "${rest[k - 1]}"`); return v; };
    if (r === '/t' || r === '/c' || r === '/q' || r === '/l') continue;
    changed = true;
    if (/^\/(grant|deny)(:r)?$/.test(r)) {
      const v = take();
      const at = v.lastIndexOf(':');
      const m = kind.exec(v.slice(at + 1));
      if (at < 1 || !m) throw new PsError(`Invalid parameter "${v}"`);
      const who = name(v.slice(0, at));
      i.acl = [...(i.acl ?? []).filter((a) => a.who !== who || !(r.endsWith(':r') || a.rights === m[1]!.toUpperCase())), { who, rights: m[1]!.toUpperCase() as Ace['rights'], ...(r.startsWith('/deny') ? { deny: true } : {}) }];
    } else if (/^\/remove(:[gd])?$/.test(r)) {
      const who = name(take());
      const [mine, all2] = [(i.acl ?? []).some((a) => a.who === who), access(c.w, abs).some((a) => a.who === who)];
      i.acl = (i.acl ?? []).filter((a) => a.who !== who || (r.endsWith(':g') ? a.deny : r.endsWith(':d') ? !a.deny : false));
      if (!mine && all2) out = `\n(practice computer) ${who} is still there, because this right is inherited from the folder above. Windows shows it with (I).`;
      for (const [, x] of all.slice(1)) x.acl = (x.acl ?? []).filter((a) => a.who !== who);
    } else if (/^\/inheritance(level)?:[edr]$/.test(r)) {
      const how = r.at(-1);
      if (how === 'd') i.acl = access(c.w, abs).map((a) => ({ who: a.who, rights: a.rights, ...(a.deny ? { deny: true } : {}) }));
      if (how === 'e') delete i.closed; else i.closed = true;
    } else if (r === '/save') { const f = take(); write(c, f, all.map(([p, x]) => `${leaf(p)}\nD:${x.closed ? 'P' : ''}AI${access(c.w, p).map((a) => `(${a.deny ? 'D' : 'A'};${a.inherited ? 'ID' : ''};${a.rights};;;${a.who})`).join('')}\n`).join('')); } else if (r === '/reset') { for (const [, x] of all) { delete x.acl; delete x.closed; } } else if (r === '/setowner') { const who = name(take()); for (const [, x] of all) x.owner = who; } else throw new PsError(`Invalid parameter "${rest[k]}"`);
  }
  if (changed) return `processed file: ${path}${out}\n${done}`;
  return `${all.map(([p, x]) => { const rows = access(c.w, p); const head = p; return rows.map((a, n) => `${n ? ' '.repeat(head.length) : head} ${a.who}:${a.inherited ? '(I)' : ''}${x.kind === 'dir' ? '(OI)(CI)' : ''}${a.deny ? '(DENY)' : ''}(${a.rights})`).join('\n'); }).join('\n\n')}\n\n${done}`;
}
/** The full name of an account or a group, if this computer or its domain knows it. */
export function known(w: PsWorld, typed: string): string | null {
  const n = typed.toLowerCase();
  const fixed = ['Everyone', 'BUILTIN\\Administrators', 'BUILTIN\\Users', 'NT AUTHORITY\\SYSTEM', 'NT AUTHORITY\\Authenticated Users', 'CREATOR OWNER'];
  const direct = fixed.find((f) => f.toLowerCase() === n || f.split('\\').at(-1)!.toLowerCase() === n);
  if (direct) return direct;
  const [dom, name] = n.includes('\\') ? n.split('\\') as [string, string] : [null, n];
  const from = w.ad?.objects.find((o) => (o.sam.toLowerCase() === name || o.name.toLowerCase() === name) && (o.kind === 'user' || o.kind === 'group'));
  if (from && (dom === null || dom === w.ad!.netbios.toLowerCase())) return `${w.ad!.netbios}\\${from.sam}`;
  const here = w.users.find((u) => u.name.toLowerCase() === name)?.name ?? Object.keys(w.groups).find((g) => g.toLowerCase() === name);
  return here && (dom === null || dom === w.host.toLowerCase()) ? `${w.host}\\${here}` : null;
}
