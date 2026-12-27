import { Block, Obj, Table, type Value } from './types.ts';
import { dateFormat, isDate, listOf, member, num, shape, shown, text } from './values.ts';

/** How objects become text at the end of a pipeline: a table if they are small, a list if they are not. */
export type Column = { head: string; get: string | ((v: Value) => Value); right?: boolean; f?: string };
type View = { cols: Column[]; group?: (v: Value) => string };

const c = (head: string, get: Column['get'] = head, right = false): Column => ({ head, get, right });
const kb = (name: string) => (v: Value) => Math.round(num(member(v, name)) / 1024);
const folder = (v: Value) => `    Directory: ${text(member(v, 'DirectoryName'))}`;
const files: View = { group: folder, cols: [c('Mode'), c('LastWriteTime', (v) => { const d = member(v, 'LastWriteTime'); return isDate(d) ? `${dateFormat(d, 'M/d/yyyy').padStart(10)}  ${dateFormat(d, 'h:mm tt').padStart(8)}` : ''; }, true), c('Length', 'Length', true), c('Name')] };

export const views: Record<string, View> = {
  'System.Diagnostics.Process': { cols: [c('Handles', 'Handles', true), c('NPM(K)', kb('NPM'), true), c('PM(K)', kb('PM'), true), c('WS(K)', kb('WS'), true), c('CPU(s)', (v) => (member(v, 'CPU') === null ? null : shape(member(v, 'CPU'), 'N2')), true), c('Id', 'Id', true), c('SI', 'SI', true), c('ProcessName')] },
  'System.Diagnostics.Process#IncludeUserName': { cols: [c('Handles', 'Handles', true), c('WS(K)', kb('WS'), true), c('CPU(s)', (v) => (member(v, 'CPU') === null ? null : shape(member(v, 'CPU'), 'N2')), true), c('Id', 'Id', true), c('UserName'), c('ProcessName')] },
  'System.ServiceProcess.ServiceController': { cols: [c('Status'), c('Name'), c('DisplayName')] },
  'System.IO.FileInfo': files, 'System.IO.DirectoryInfo': files,
  'Microsoft.Win32.RegistryKey': { group: (v) => `    Hive: ${text(member(v, 'PSParentPath'))}`, cols: [c('Name', 'PSChildName'), c('Property')] },
  'Microsoft.PowerShell.Commands.LocalUser': { cols: [c('Name'), c('Enabled'), c('Description')] },
  'Microsoft.PowerShell.Commands.LocalGroup': { cols: [c('Name'), c('Description')] },
  'Microsoft.PowerShell.Commands.LocalPrincipal': { cols: [c('ObjectClass'), c('Name'), c('PrincipalSource')] },
  'MSFT_NetTCPConnection': { cols: [c('LocalAddress'), c('LocalPort'), c('RemoteAddress'), c('RemotePort'), c('State'), c('OwningProcess')] },
  'MSFT_ScheduledTask': { cols: [c('TaskPath'), c('TaskName'), c('State')] },
  'Microsoft.PowerShell.Commands.FileHashInfo': { cols: [c('Algorithm'), c('Hash'), c('Path')] },
  'System.Management.Automation.Signature': { group: folder, cols: [c('SignerCertificate'), c('Status'), c('Path', (v) => text(member(v, 'Path')).split('\\').at(-1)!)] },
  'System.Diagnostics.Eventing.Reader.EventLogRecord': { group: (v) => `   ProviderName: ${text(member(v, 'ProviderName'))}`, cols: [c('TimeCreated'), c('Id', 'Id', true), c('LevelDisplayName'), c('Message', (v) => text(member(v, 'Message')).split('\n')[0]!)] },
  'System.Diagnostics.Eventing.Reader.EventLogConfiguration': { cols: [c('LogMode'), c('MaximumSizeInBytes', 'MaximumSizeInBytes', true), c('RecordCount', 'RecordCount', true), c('LogName')] },
  'MSFT_SmbShare': { cols: [c('Name'), c('ScopeName'), c('Path'), c('Description')] },
  'MSFT_SmbShareAccessControlEntry': { cols: [c('Name'), c('ScopeName'), c('AccountName'), c('AccessControlType'), c('AccessRight')] },
  'System.Security.AccessControl.DirectorySecurity': { group: folder, cols: [c('Path', (v) => text(member(v, 'Path')).split('\\').at(-1)!), c('Owner'), c('Access', (v) => text(member(v, 'AccessToString')))] },
  'System.Management.Automation.AliasInfo': { cols: [c('CommandType'), c('Name', 'DisplayName')] },
  'System.Management.Automation.CmdletInfo': { cols: [c('CommandType'), c('Name'), c('About')] },
  'Microsoft.PowerShell.Commands.GroupInfo': { cols: [c('Count', 'Count', true), c('Name'), c('Group')] },
  'Microsoft.PowerShell.Commands.HistoryInfo': { cols: [c('Id', 'Id', true), c('CommandLine')] },
  'Microsoft.BitLocker.BitLockerVolume': { cols: [c('VolumeType'), c('MountPoint'), c('VolumeStatus'), c('EncryptionPercentage', 'EncryptionPercentage', true), c('KeyProtector'), c('ProtectionStatus')] },
  'Microsoft.Windows.ServerManager.Feature': { cols: [c('Display Name', (v) => `[${text(member(v, 'InstallState')) === 'Installed' ? 'X' : ' '}] ${text(member(v, 'DisplayName'))}`), c('Name'), c('Install State', 'InstallState')] },
  'MSFT_DNSClientServerAddress': { cols: [c('InterfaceAlias'), c('AddressFamily'), c('ServerAddresses')] },
  'Selected.String': { cols: [] },
};
/** The short list that Windows shows for a big object, unless you ask for more. */
export const lists: Record<string, string[]> = {
  'Microsoft.GroupPolicy.Gpo': ['DisplayName', 'DomainName', 'Owner', 'Id', 'GpoStatus', 'CreationTime', 'ModificationTime'],
  'System.TimeSpan': ['Days', 'Hours', 'Minutes', 'Seconds', 'Milliseconds', 'TotalDays', 'TotalHours', 'TotalMinutes', 'TotalSeconds'],
};

const LIMIT = 118;
export function cell(v: Value | undefined): string {
  if (v === null || v === undefined) return '';
  if (isDate(v)) return shown(v);
  if (Array.isArray(v)) return `{${v.slice(0, 4).map(text).join(', ')}${v.length > 4 ? '...' : ''}}`;
  if (typeof v === 'number' && !Number.isInteger(v)) return String(Number(v.toPrecision(15)));
  if (v instanceof Table) return `{${[...v.entries.values()].map(([k]) => k).join(', ')}}`;
  if (v instanceof Block) return v.source;
  return text(v);
}
const read = (v: Value, col: Column) => { const x = typeof col.get === 'string' ? member(v, col.get) : col.get(v); return col.f ? shape(x, col.f) : cell(x); };

export function table(rows: Value[], cols: Column[], wrap = false): string {
  const body = rows.map((r) => cols.map((k) => read(r, k).replace(/\r?\n/g, wrap ? ' ' : ' ')));
  const right = cols.map((k, i) => k.right ?? rows.every((r) => { const x = typeof k.get === 'string' ? member(r, k.get) : body[0]![i] === undefined ? null : k.get(r); return typeof x === 'number'; }));
  const width = cols.map((k, i) => Math.max(k.head.length, ...body.map((b) => b[i]!.length)));
  // The last columns pay for a table that is too wide, exactly as on a real screen.
  const total = () => width.reduce((a, b) => a + b + 1, -1);
  if (!wrap) for (let i = width.length - 1; i >= 0 && total() > LIMIT; i--) width[i] = Math.max(Math.min(width[i]!, Math.max(cols[i]!.head.length, 12)), width[i]! - (total() - LIMIT));
  const cut = (t: string, w: number) => (t.length > w ? `${t.slice(0, Math.max(0, w - 3))}...` : t);
  const line = (b: string[]) => b.map((t, i) => (right[i] ? cut(t, width[i]!).padStart(width[i]!) : cut(t, width[i]!).padEnd(width[i]!))).join(' ').trimEnd();
  return [line(cols.map((k) => k.head)), line(cols.map((k) => '-'.repeat(k.head.length))), ...body.map(line)].join('\n');
}
export function list(rows: Value[], cols: Column[]): string {
  const width = Math.max(...cols.map((k) => k.head.length));
  return rows.map((r) => cols.map((k) => `${k.head.padEnd(width)} : ${read(r, k).replace(/\n/g, `\n${' '.repeat(width + 3)}`)}`).join('\n')).join('\n\n');
}
const plain = (v: Obj) => Object.keys(v.props).filter((k) => !k.startsWith('__'));

/** The text of a finished pipeline. */
export function render(values: Value[]): string {
  const out: string[] = [];
  let i = 0;
  const flat = values.flatMap((v) => (Array.isArray(v) ? v : [v]));
  while (i < flat.length) {
    const v = flat[i]!;
    if (v === null) { i++; continue; }
    if (v instanceof Table) { out.push(`\n${table([...v.entries.values()].map(([k, x]) => new Obj('E', { Name: k, Value: x })), [c('Name'), c('Value')])}\n`); i++; continue; }
    if (!(v instanceof Obj)) { out.push(isDate(v) ? `\n${dateFormat(v, 'dddd, MMMM d, yyyy h:mm:ss tt')}\n` : typeof v === 'number' ? cell(v) : text(v)); i++; continue; }
    if (v.type === 'Format') { out.push(text(v.from as string)); i++; continue; }
    if (v.text !== undefined && !Object.keys(v.props).length) { out.push(v.text); i++; continue; }
    const same: Obj[] = [];
    while (i < flat.length && flat[i] instanceof Obj && (flat[i] as Obj).type === v.type && (flat[i] as Obj).type !== 'Format') same.push(flat[i++] as Obj);
    out.push(`\n${objects(same)}\n`);
  }
  return out.join('\n').replace(/^\n+/, '\n').replace(/\n{3,}/g, '\n\n');
}
function objects(rows: Obj[]): string {
  const first = rows[0]!;
  const view = views[first.type];
  if (view?.cols.length) {
    if (!view.group) return table(rows, view.cols);
    const parts: string[] = [];
    let k = 0;
    while (k < rows.length) { const head = view.group(rows[k]!); const same = []; while (k < rows.length && view.group(rows[k]!) === head) same.push(rows[k++]!); parts.push(`${head}\n\n${table(same, view.cols)}`); }
    return parts.join('\n\n\n');
  }
  // Objects from the directory are always a list, however few properties they have.
  const names = lists[first.type]?.filter((n) => Object.hasOwn(first.props, n)) ?? plain(first);
  const cols = names.map((n): Column => ({ head: n, get: n }));
  return names.length <= 4 && !lists[first.type] && !/ActiveDirectory|GroupPolicy/.test(first.type) ? table(rows, cols) : list(rows, cols);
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
