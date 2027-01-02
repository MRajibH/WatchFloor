import { Block, Obj, Table, type Value } from './types.ts';
import { dateFormat, entriesOf, isDate, listOf, member, num, shape, shown, text } from './values.ts';

/** How objects become text at the end of a pipeline: a table if they are small, a list if they are not. */
export type Column = { head: string; get: string | ((v: Value) => Value); /** Without this, numbers and choices stand on the right. */ right?: boolean; f?: string; /** A fixed width, as in the views that come with Windows. */ w?: number };
type View = { cols: Column[]; group?: (v: Value) => string };

const c = (head: string, get: Column['get'] = head, right = false, w?: number): Column => ({ head, get, right, ...(w ? { w } : {}) });
const kb = (name: string) => (v: Value) => Math.round(num(member(v, name)) / 1024);
const folder = (v: Value) => `    Directory: ${text(member(v, 'DirectoryName'))}`;
const files: View = { group: folder, cols: [c('Mode', 'Mode', false, 7), c('LastWriteTime', (v) => { const d = member(v, 'LastWriteTime'); return isDate(d) ? `${dateFormat(d, 'M/d/yyyy').padStart(10)}  ${dateFormat(d, 'h:mm tt').padStart(8)}` : ''; }, true, 26), c('Length', 'Length', true, 14), c('Name')] };

export const views: Record<string, View> = {
  'System.Diagnostics.Process': { cols: [c('Handles', 'Handles', true, 7), c('NPM(K)', kb('NPM'), true, 7), c('PM(K)', kb('PM'), true, 8), c('WS(K)', kb('WS'), true, 10), c('CPU(s)', (v) => (member(v, 'CPU') === null ? null : shape(member(v, 'CPU'), 'N2')), true, 10), c('Id', 'Id', true, 6), c('SI', 'SI', true, 3), c('ProcessName')] },
  'System.Diagnostics.Process#IncludeUserName': { cols: [c('Handles', 'Handles', true), c('WS(K)', kb('WS'), true), c('CPU(s)', (v) => (member(v, 'CPU') === null ? null : shape(member(v, 'CPU'), 'N2')), true), c('Id', 'Id', true), c('UserName'), c('ProcessName')] },
  'System.ServiceProcess.ServiceController': { cols: [c('Status', 'Status', false, 8), c('Name', 'Name', false, 18), c('DisplayName', 'DisplayName', false, 38)] },
  'System.IO.FileInfo': files, 'System.IO.DirectoryInfo': files,
  'Microsoft.Win32.RegistryKey': { group: (v) => `    Hive: ${text(member(v, 'PSParentPath'))}`, cols: [c('Name', 'PSChildName'), c('Property')] },
  'Microsoft.PowerShell.Commands.LocalUser': { cols: [c('Name'), c('Enabled'), c('Description')] },
  'Microsoft.PowerShell.Commands.LocalGroup': { cols: [c('Name'), c('Description')] },
  'Microsoft.PowerShell.Commands.LocalPrincipal': { cols: [c('ObjectClass'), c('Name'), c('PrincipalSource')] },
  'MSFT_NetTCPConnection': { cols: [c('LocalAddress'), c('LocalPort'), c('RemoteAddress'), c('RemotePort'), c('State'), c('OwningProcess')] },
  'MSFT_ScheduledTask': { cols: [c('TaskPath'), c('TaskName'), c('State')] },
  'Microsoft.PowerShell.Commands.FileHashInfo': { cols: [c('Algorithm'), c('Hash'), c('Path')] },
  'System.Management.Automation.Signature': { group: folder, cols: [c('SignerCertificate'), c('Status'), c('Path', (v) => text(member(v, 'Path')).split('\\').at(-1)!)] },
  'System.Diagnostics.Eventing.Reader.EventLogRecord': { group: (v) => `   ProviderName: ${text(member(v, 'ProviderName'))}`, cols: [c('TimeCreated', 'TimeCreated', false, 25), c('Id', 'Id', true, 8), c('LevelDisplayName', 'LevelDisplayName', false, 16), c('Message', (v) => text(member(v, 'Message')).split('\n')[0]!)] },
  'System.Diagnostics.Eventing.Reader.EventLogConfiguration': { cols: [c('LogMode'), c('MaximumSizeInBytes', 'MaximumSizeInBytes', true), c('RecordCount', 'RecordCount', true), c('LogName')] },
  'System.Collections.DictionaryEntry': { cols: [c('Name', 'Name', false, 30), c('Value')] },
  'MSFT_SmbShare': { cols: [c('Name'), c('ScopeName'), c('Path'), c('Description')] },
  'MSFT_SmbShareAccessControlEntry': { cols: [c('Name'), c('ScopeName'), c('AccountName'), c('AccessControlType'), c('AccessRight')] },
  'System.Security.AccessControl.DirectorySecurity': { group: folder, cols: [c('Path', (v) => text(member(v, 'Path')).split('\\').at(-1)!), c('Owner'), c('Access', (v) => text(member(v, 'AccessToString')))] },
  'System.Management.Automation.AliasInfo': { cols: [c('CommandType'), c('Name', 'DisplayName')] },
  'System.Management.Automation.CmdletInfo': { cols: [c('CommandType'), c('Name'), c('About')] },
  'Microsoft.PowerShell.Commands.GroupInfo': { cols: [c('Count', 'Count', true, 5), c('Name', 'Name', false, 25), c('Group')] }, 'Microsoft.PowerShell.Commands.GroupInfoNoElement': { cols: [c('Count', 'Count', true, 5), c('Name')] },
  'Microsoft.PowerShell.Commands.MemberDefinition': { group: (v) => `   TypeName: ${text(member(v, 'TypeName'))}`, cols: [c('Name'), c('MemberType'), c('Definition')] },
  'Microsoft.PowerShell.Commands.HistoryInfo': { cols: [c('Id', 'Id', true), c('CommandLine')] },
  'Microsoft.BitLocker.BitLockerVolume': { cols: [c('VolumeType'), c('MountPoint'), c('VolumeStatus'), c('EncryptionPercentage', 'EncryptionPercentage', true), c('KeyProtector'), c('ProtectionStatus')] },
  'Microsoft.Windows.ServerManager.Feature': { cols: [c('Display Name', (v) => `[${text(member(v, 'InstallState')) === 'Installed' ? 'X' : ' '}] ${text(member(v, 'DisplayName'))}`), c('Name'), c('Install State', 'InstallState')] },
  'MSFT_DNSClientServerAddress': { cols: [c('InterfaceAlias'), c('AddressFamily'), c('ServerAddresses')] },
};
/** The short list that Windows shows for a big object, unless you ask for more. */
const lists: Record<string, string[]> = {
  'Microsoft.GroupPolicy.Gpo': ['DisplayName', 'DomainName', 'Owner', 'Id', 'GpoStatus', 'CreationTime', 'ModificationTime'],
  'System.TimeSpan': ['Days', 'Hours', 'Minutes', 'Seconds', 'Milliseconds', 'Ticks', 'TotalDays', 'TotalHours', 'TotalMinutes', 'TotalSeconds', 'TotalMilliseconds'],
};

const LIMIT = 118;
export function cell(v: Value | undefined): string {
  if (v === null || v === undefined) return '';
  if (isDate(v)) return shown(v);
  if (Array.isArray(v)) return `{${v.slice(0, 4).map(text).join(', ')}${v.length > 4 ? '...' : ''}}`;
  if (typeof v === 'number' && !Number.isInteger(v)) return String(Number(v.toPrecision(15)));
  if (v instanceof Table) return `{${[...v.entries.values()].slice(0, 4).map(([k, x]) => `[${k}, ${text(x)}]`).join(', ')}${v.entries.size > 4 ? '...' : ''}}`;
  if (v instanceof Block) return v.source;
  return text(v);
}
const read = (v: Value, col: Column) => { const x = typeof col.get === 'string' ? member(v, col.get) : col.get(v); return col.f ? shape(x, col.f) : cell(x); };

type Frame = { cols: Column[]; right: boolean[]; width: number[] };
/** Windows looks at the first object only to decide how wide the columns are and which ones stand on the right. */
function frame(rows: Value[], cols: Column[], wrap = false): Frame {
  const right = cols.map((k) => { if (k.right !== undefined) return k.right; const x = rows.length ? (typeof k.get === 'string' ? member(rows[0]!, k.get) : k.get(rows[0]!)) : null; return typeof x === 'number' || typeof x === 'boolean' || (x instanceof Obj && x.type === 'Enum'); });
  const width = cols.map((k) => k.w ?? Math.max(k.head.length, ...rows.map((r) => flat(read(r, k)).length)));
  // A table that is too wide loses its last columns without a word, and the last one left is cut.
  while (!wrap) {
    const over = width.reduce((n, w) => n + w + 1, -1) - LIMIT;
    if (over <= 0) break;
    if (width.at(-1)! > over || width.length === 1) { width[width.length - 1] = Math.max(1, width.at(-1)! - over); break; }
    width.pop();
  }
  return { cols: cols.slice(0, width.length), right, width };
}
const flat = (t: string) => t.replace(/\r?\n/g, ' ');
const cut = (t: string, w: number) => (t.length > w ? `${t.slice(0, Math.max(0, w - 3))}...` : t);
const line = (f: Frame, cells: string[]) => cells.map((t, i) => (f.right[i] ? cut(t, f.width[i]!).padStart(f.width[i]!) : cut(t, f.width[i]!).padEnd(f.width[i]!))).join(' ').trimEnd();
const row = (f: Frame, v: Value) => line(f, f.cols.map((k) => flat(read(v, k))));
const heading = (f: Frame) => [line(f, f.cols.map((k) => k.head)), line(f, f.cols.map((k) => '-'.repeat(k.head.length)))];
export function table(rows: Value[], cols: Column[], { wrap = false, heads = true } = {}): string {
  const f = frame(rows, cols, wrap);
  return [...(heads ? heading(f) : []), ...rows.map((v) => row(f, v))].join('\n');
}
export function list(rows: Value[], cols: Column[]): string {
  const width = Math.max(...cols.map((k) => k.head.length));
  return rows.map((r) => cols.map((k) => `${k.head.padEnd(width)} : ${read(r, k).replace(/\n/g, `\n${' '.repeat(width + 3)}`)}`).join('\n')).join('\n\n');
}
const plain = (v: Obj) => Object.keys(v.props).filter((k) => !k.startsWith('__'));

const isText = (v: Obj) => v.type === 'Microsoft.PowerShell.Commands.MatchInfo' || (v.text !== undefined && !Object.keys(v.props).length);

/**
 * The text of a finished pipeline. The first object opens a table, and what follows goes into the same
 * table. So an object with other properties shows up as an empty line, as it does in a real window.
 */
export function render(values: Value[]): string {
  const out: string[] = [];
  const all = values.flatMap((v): Value[] => (Array.isArray(v) ? v : [v])).flatMap((v): Value[] => (v instanceof Table ? entriesOf(v) : [v]));
  let open: { type: string; auto: boolean; head: string; f: Frame } | null = null;
  const gap = () => { if (out.length && out.at(-1) !== '') out.push(''); else if (!out.length) out.push(''); };
  all.forEach((v, i) => {
    if (v === null) return;
    if (!(v instanceof Obj)) {
      if (isDate(v)) { gap(); out.push(dateFormat(v, 'dddd, MMMM d, yyyy h:mm:ss tt'), ''); open = null; } else out.push(typeof v === 'number' ? cell(v) : text(v));
      return;
    }
    if (v.type === 'Format') { gap(); out.push(text(v.from as string).replace(/^\n|\n$/g, ''), ''); open = null; return; }
    if (isText(v)) { out.push(text(v)); return; }
    const view = views[v.type];
    const head = view?.group?.(v) ?? '';
    if (open && (open.auto || (open.type === v.type && open.head === head))) { out.push(row(open.f, v)); return; }
    const names = lists[v.type]?.filter((n) => Object.hasOwn(v.props, n)) ?? plain(v);
    // Objects from the directory are always a list, however few properties they have.
    if (!view && (names.length > 4 || lists[v.type] || /ActiveDirectory|GroupPolicy/.test(v.type))) { gap(); out.push(list([v], names.map((n) => ({ head: n, get: n }))), ''); open = null; return; }
    const same: Value[] = [];
    for (const x of all.slice(i)) { if (!(x instanceof Obj) || x.type !== v.type || (view?.group?.(x) ?? '') !== head) break; same.push(x); }
    const f = frame(same, view?.cols ?? names.map((n) => ({ head: n, get: n })));
    gap();
    if (head) out.push(head, '');
    out.push(...heading(f), row(f, v));
    open = { type: v.type, auto: !view, head, f };
  });
  if (out.length && !(all.at(-1) !== null && typeof all.at(-1) !== 'object') && out.at(-1) !== '') out.push('');
  return out.join('\n');
}

/** Columns that a learner names: a name, a pattern, or @{ Name = …; Expression = { … } }. */
export function columns(asked: Value, sample: Value | undefined, evaluate: (b: Block, on: Value) => Value): Column[] {
  return listOf(asked).flatMap((a): Column[] => {
    if (a instanceof Block) return [{ head: a.source.trim(), get: (v) => evaluate(a, v) }];
    if (a instanceof Table) {
      const pick = (...names: string[]) => { for (const [k, [, v]] of a.entries) if (names.some((n) => n.startsWith(k))) return v; return null; };
      const e = pick('expression');
      const head = text(pick('name', 'label') ?? (e instanceof Block ? e.source.trim() : text(e)));
      const f = text(pick('formatstring'));
      return [{ head, get: e instanceof Block ? (v) => evaluate(e, v) : text(e), ...(f ? { f } : {}) }];
    }
    const t = text(a);
    if (/[*?]/.test(t)) { const re = new RegExp(`^${t.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, 'i'); return sample instanceof Obj ? plain(sample).filter((n) => re.test(n)).map((n) => ({ head: n, get: n })) : []; }
    const real = sample instanceof Obj ? plain(sample).find((n) => n.toLowerCase() === t.toLowerCase()) : undefined;
    return [{ head: real ?? t, get: t }];
  });
}
