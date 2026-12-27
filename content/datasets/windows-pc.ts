import type { Item, PsWorld, WinProc, WinService } from '../../src/lib/engines/powershell/types.ts';
import { file, folder, key } from '../../src/lib/engines/powershell/tree.ts';
import { lanternfishDomain } from './directory.ts';
import { laptopEvents, lure } from './windows-events.ts';

/** A clean Windows computer at Lanternfish. Each lab adds what it needs. */
const ms = 'Microsoft Windows, O=Microsoft Corporation';
const exe = (size: number, signer = ms) => file('', { size, signer, time: '2027-01-13 03:12' });
const sys = 'C:\\Windows\\System32';

export const winProc = (id: number, parent: number, name: string, path: string, user: string, more: Partial<WinProc> = {}): WinProc => {
  const ws = more.ws ?? 18_400;
  const handles = more.handles ?? 260;
  return { id, parent, name, path, user, cpu: 1.2, ws, handles, pm: Math.round(ws * 0.42), npm: Math.round(handles / 21) + 3, si: user.startsWith('NT AUTHORITY') ? 0 : 1, start: '2027-01-26 07:58:10', line: path, ...more };
};
const system = 'NT AUTHORITY\\SYSTEM';

export const normalProcs = (user: string): WinProc[] => [
  winProc(4, 0, 'System', '', system, { cpu: 214.6, ws: 148, handles: 4180 }), winProc(472, 4, 'smss', `${sys}\\smss.exe`, system, { ws: 1_180, handles: 53 }),
  winProc(708, 688, 'wininit', `${sys}\\wininit.exe`, system, { ws: 6_900 }), winProc(780, 708, 'services', `${sys}\\services.exe`, system, { cpu: 9.4, ws: 10_800, handles: 712 }), winProc(804, 708, 'lsass', `${sys}\\lsass.exe`, system, { cpu: 21.7, ws: 27_900, handles: 1544 }),
  winProc(924, 780, 'svchost', `${sys}\\svchost.exe`, system, { cpu: 12.8, ws: 31_300, handles: 1190, line: `${sys}\\svchost.exe -k DcomLaunch -p` }), winProc(1012, 780, 'svchost', `${sys}\\svchost.exe`, 'NT AUTHORITY\\NETWORK SERVICE', { cpu: 6.1, ws: 16_100, line: `${sys}\\svchost.exe -k RPCSS -p` }),
  winProc(1388, 780, 'svchost', `${sys}\\svchost.exe`, system, { cpu: 33.5, ws: 64_200, handles: 1820, line: `${sys}\\svchost.exe -k netsvcs -p -s Schedule` }), winProc(1520, 780, 'svchost', `${sys}\\svchost.exe`, 'NT AUTHORITY\\LOCAL SERVICE', { cpu: 17.9, ws: 24_700, line: `${sys}\\svchost.exe -k LocalServiceNetworkRestricted -p -s EventLog` }),
  winProc(2304, 780, 'spoolsv', `${sys}\\spoolsv.exe`, system, { cpu: 0.8, ws: 12_400 }), winProc(3112, 780, 'MsMpEng', 'C:\\ProgramData\\Microsoft\\Windows Defender\\Platform\\4.18.26120.9-0\\MsMpEng.exe', system, { cpu: 188.3, ws: 241_800, pm: 260_100, handles: 980 }),
  winProc(4720, 4688, 'explorer', 'C:\\Windows\\explorer.exe', user, { cpu: 41.2, ws: 168_300, pm: 92_500, handles: 2870, start: '2027-01-26 08:02:16' }),
];
const svc = (name: string, display: string, status: WinService['status'], start: WinService['start'], group = 'netsvcs', account = 'LocalSystem', path?: string): WinService => ({ name, display, status, start, account, path: path ?? `${sys}\\svchost.exe -k ${group} -p` });
export const normalServices = (): WinService[] => [
  svc('BITS', 'Background Intelligent Transfer Service', 'Stopped', 'Manual'), svc('Dhcp', 'DHCP Client', 'Running', 'Automatic', 'LocalServiceNetworkRestricted', 'NT AUTHORITY\\LocalService'), svc('Dnscache', 'DNS Client', 'Running', 'Automatic', 'NetworkService', 'NT AUTHORITY\\NetworkService'),
  svc('EventLog', 'Windows Event Log', 'Running', 'Automatic', 'LocalServiceNetworkRestricted', 'NT AUTHORITY\\LocalService'), svc('LanmanServer', 'Server', 'Running', 'Automatic'), svc('LanmanWorkstation', 'Workstation', 'Running', 'Automatic', 'NetworkService', 'NT AUTHORITY\\NetworkService'), svc('mpssvc', 'Windows Defender Firewall', 'Running', 'Automatic', 'LocalServiceNoNetwork', 'NT AUTHORITY\\LocalService'),
  svc('RemoteRegistry', 'Remote Registry', 'Stopped', 'Disabled', 'localService', 'NT AUTHORITY\\LocalService'), svc('Schedule', 'Task Scheduler', 'Running', 'Automatic'), svc('SecurityHealthService', 'Windows Security Service', 'Running', 'Manual', '', 'LocalSystem', `${sys}\\SecurityHealthService.exe`),
  svc('Spooler', 'Print Spooler', 'Running', 'Automatic', '', 'LocalSystem', `${sys}\\spoolsv.exe`), svc('TermService', 'Remote Desktop Services', 'Stopped', 'Manual', 'NetworkService', 'NT AUTHORITY\\NetworkService'), svc('WinDefend', 'Microsoft Defender Antivirus Service', 'Running', 'Automatic', '', 'LocalSystem', 'C:\\ProgramData\\Microsoft\\Windows Defender\\Platform\\4.18.26120.9-0\\MsMpEng.exe'), svc('WinRM', 'Windows Remote Management (WS-Management)', 'Stopped', 'Manual', 'NetworkService', 'NT AUTHORITY\\NetworkService'),
  svc('wuauserv', 'Windows Update', 'Running', 'Manual'),
];

export type PcExtra = { home?: Record<string, Item>; root?: Record<string, Item>; hkcu?: Record<string, Item>; hklmSoftware?: Record<string, Item>; run?: Record<string, string> } & Partial<Omit<PsWorld, 'drives' | 'home' | 'settings'>> & { settings?: Partial<PsWorld['settings']>; drives?: Record<string, Item>; homeName?: string };

export function windowsPc(extra: PcExtra = {}): PsWorld {
  const { home = {}, root = {}, hkcu = {}, hklmSoftware = {}, run = {}, settings = {}, drives = {}, homeName = 'n.haddad', ...rest } = extra;
  const user = rest.user ?? 'LANTERNFISH\\n.haddad';
  const everyone = [{ who: 'NT AUTHORITY\\SYSTEM', rights: 'F' as const }, { who: 'BUILTIN\\Administrators', rights: 'F' as const }, { who: 'BUILTIN\\Users', rights: 'RX' as const }];
  const personal: Item = folder({
    AppData: folder({ Local: folder({ Temp: folder({}) }), Roaming: folder({ Microsoft: folder({}) }) }, { hidden: true }), Desktop: folder({}), Documents: folder({}), Downloads: folder({}), ...home,
  }, { closed: true, owner: `LANTERNFISH\\${homeName}`, acl: [{ who: 'NT AUTHORITY\\SYSTEM', rights: 'F' }, { who: 'BUILTIN\\Administrators', rights: 'F' }, { who: `LANTERNFISH\\${homeName}`, rights: 'F' }] });
  return {
    host: 'LF-WS-019', user, domain: 'LANTERNFISH', elevated: true, now: '2027-01-26 10:55:20', cwd: `C:\\Users\\${homeName}`, home: `C:\\Users\\${homeName}`, os: 'Microsoft Windows 11 Pro',
    drives: {
      C: folder({
        'Program Files': folder({ 'Windows Defender': folder({}), 'Microsoft Office': folder({ root: folder({ Office16: folder({ 'EXCEL.EXE': exe(68_410_880, 'Microsoft Corporation, O=Microsoft Corporation'), 'OUTLOOK.EXE': exe(48_122_368, 'Microsoft Corporation, O=Microsoft Corporation'), 'WINWORD.EXE': exe(1_638_400, 'Microsoft Corporation, O=Microsoft Corporation') }) }) }) }),
        'Program Files (x86)': folder({ Microsoft: folder({ Edge: folder({ Application: folder({ 'msedge.exe': exe(4_213_760, 'Microsoft Corporation, O=Microsoft Corporation') }) }) }) }),
        ProgramData: folder({ Microsoft: folder({}) }, { hidden: true }),
        Users: folder({ Public: folder({ Documents: folder({}) }), [homeName]: personal }),
        Windows: folder({
          'explorer.exe': exe(5_820_416), Temp: folder({}), System32: folder({ 'cmd.exe': exe(323_584), config: folder({ SAM: file('', { size: 131_072 }), SECURITY: file('', { size: 65_536 }), SYSTEM: file('', { size: 25_427_968 }) }), drivers: folder({ etc: folder({ hosts: file('# localhost name resolution is handled within DNS itself.\n#\t127.0.0.1       localhost\n') }) }), 'lsass.exe': exe(83_704), 'notepad.exe': exe(360_448), 'services.exe': exe(776_336), 'smss.exe': exe(163_840), 'spoolsv.exe': exe(908_288), 'svchost.exe': exe(88_232), 'whoami.exe': exe(77_824), WindowsPowerShell: folder({ 'v1.0': folder({ 'powershell.exe': exe(454_656) }) }), winevt: folder({ Logs: folder({ 'Security.evtx': file('', { size: 20_975_616 }), 'System.evtx': file('', { size: 9_506_816 }) }) }), 'wininit.exe': exe(434_176) }),
        }, { owner: 'NT SERVICE\\TrustedInstaller' }),
        ...root,
      }, { acl: everyone, owner: 'NT SERVICE\\TrustedInstaller' }),
      HKLM: key({}, {
        SAM: key({}, {}), SECURITY: key({}, {}),
        SOFTWARE: key({}, {
          Microsoft: key({}, { Windows: key({}, { CurrentVersion: key({ ProgramFilesDir: 'C:\\Program Files' }, { Run: key({ SecurityHealth: `${sys}\\SecurityHealthSystray.exe` }), RunOnce: key({}), Policies: key({}, { System: key({ EnableLUA: 1, ConsentPromptBehaviorAdmin: 5 }) }) }) }), 'Windows NT': key({}, { CurrentVersion: key({ ProductName: 'Windows 11 Pro', DisplayVersion: '25H2', CurrentBuild: '26200' }) }) }),
          Policies: key({}, { Microsoft: key({}, { Windows: key({}, {}), 'Windows NT': key({}, {}) }) }), ...hklmSoftware,
        }),
        SYSTEM: key({}, { CurrentControlSet: key({}, { Control: key({}, { Lsa: key({ LimitBlankPasswordUse: 1, RunAsPPL: 1, NoLMHash: 1 }) }), Services: key({}, { Spooler: key({ ImagePath: `${sys}\\spoolsv.exe`, Start: 2, Type: 272 }) }) }) }),
      }),
      HKCU: key({}, { Environment: key({ TEMP: `C:\\Users\\${homeName}\\AppData\\Local\\Temp` }), Software: key({}, { Microsoft: key({}, { Windows: key({}, { CurrentVersion: key({}, { Run: key({ OneDrive: `"C:\\Program Files\\Microsoft OneDrive\\OneDrive.exe" /background`, ...run }), Explorer: key({}, { ...hkcu }), Policies: key({}, {}) }) }) }) }) }),
      ...drives,
    },
    procs: normalProcs(user), services: normalServices(),
    connections: [
      { local: '0.0.0.0', lport: 135, remote: '0.0.0.0', rport: 0, state: 'Listen', pid: 1012 }, { local: '0.0.0.0', lport: 445, remote: '0.0.0.0', rport: 0, state: 'Listen', pid: 4 },
      { local: '10.20.10.19', lport: 49_714, remote: '10.20.20.40', rport: 5985, state: 'Established', pid: 1520 }, { local: '10.20.10.19', lport: 50_022, remote: '10.20.20.20', rport: 445, state: 'Established', pid: 4 },
    ],
    tasks: [
      { path: '\\', name: 'MicrosoftEdgeUpdateTaskMachineCore', state: 'Ready', author: 'Microsoft Corporation', execute: 'C:\\Program Files (x86)\\Microsoft\\EdgeUpdate\\MicrosoftEdgeUpdate.exe', argument: '/c', when: 'Every day', user: 'SYSTEM' },
      { path: '\\Microsoft\\Windows\\Defrag\\', name: 'ScheduledDefrag', state: 'Ready', author: 'Microsoft Corporation', execute: '%windir%\\system32\\defrag.exe', argument: '-c -h -k -g -$', when: 'Maintenance', user: 'SYSTEM' },
      { path: '\\Microsoft\\Windows\\UpdateOrchestrator\\', name: 'Schedule Scan', state: 'Ready', author: 'Microsoft Corporation', execute: '%systemroot%\\system32\\usoclient.exe', argument: 'StartScan', when: 'Every day', user: 'SYSTEM' },
      { path: '\\Microsoft\\Windows\\Windows Defender\\', name: 'Windows Defender Scheduled Scan', state: 'Ready', author: 'Microsoft Corporation', execute: 'C:\\ProgramData\\Microsoft\\Windows Defender\\Platform\\4.18.26120.9-0\\MpCmdRun.exe', argument: 'Scan -ScheduleJob', when: 'Every day', user: 'SYSTEM' },
    ],
    users: [
      { name: 'Administrator', enabled: false, about: 'Built-in account for administering the computer/domain', lastLogon: null, passwordSet: null }, { name: 'DefaultAccount', enabled: false, about: 'A user account managed by the system.', lastLogon: null, passwordSet: null },
      { name: 'Guest', enabled: false, about: 'Built-in account for guest access to the computer/domain', lastLogon: null, passwordSet: null }, { name: 'lfadmin', enabled: true, about: 'Local administrator for IT', lastLogon: '2026-09-03 14:10', passwordSet: '2023-05-11 09:20' },
    ],
    groups: { Administrators: ['LF-WS-019\\Administrator', 'LF-WS-019\\lfadmin', 'LANTERNFISH\\Domain Admins'], 'Backup Operators': [], 'Remote Desktop Users': [], Users: ['LANTERNFISH\\Domain Users'] },
    shares: [{ name: 'ADMIN$', path: 'C:\\Windows', about: 'Remote Admin', access: [{ who: 'BUILTIN\\Administrators', right: 'Full' }] }, { name: 'C$', path: 'C:\\', about: 'Default share', access: [{ who: 'BUILTIN\\Administrators', right: 'Full' }] }, { name: 'IPC$', path: '', about: 'Remote IPC', access: [{ who: 'BUILTIN\\Administrators', right: 'Full' }] }],
    memberOf: ['BUILTIN\\Administrators', 'BUILTIN\\Users', 'NT AUTHORITY\\INTERACTIVE', 'NT AUTHORITY\\Authenticated Users', 'LANTERNFISH\\Domain Users'],
    events: () => [], ad: null,
    tickets: [
      { client: 'n.haddad @ CORP.LANTERNFISH.EXAMPLE', server: 'krbtgt/CORP.LANTERNFISH.EXAMPLE @ CORP.LANTERNFISH.EXAMPLE', enc: 'AES-256-CTS-HMAC-SHA1-96', start: '2027-01-26 08:02:11', end: '2027-01-26 18:02:11' },
      { client: 'n.haddad @ CORP.LANTERNFISH.EXAMPLE', server: 'cifs/lf-file-01.corp.lanternfish.example @ CORP.LANTERNFISH.EXAMPLE', enc: 'AES-256-CTS-HMAC-SHA1-96', start: '2027-01-26 08:03:40', end: '2027-01-26 18:02:11' },
    ], history: [],
    ...rest,
    settings: {
      firewall: { Domain: true, Private: true, Public: true }, realtime: true, smb1: false, smbSigning: true, bitlocker: { on: true, percent: 100, protectors: ['Tpm', 'RecoveryPassword'] }, features: {},
      address: { ip: '10.20.10.19', prefix: 24, gateway: '10.20.10.1', dns: '10.20.20.10', dhcp: true, mac: '02-42-0A-14-0A-13' }, pending: [],
      audit: { Logon: { success: true, failure: true }, 'Special Logon': { success: true, failure: false }, 'Process Creation': { success: false, failure: false }, 'Other Object Access Events': { success: false, failure: false }, 'User Account Management': { success: true, failure: false }, 'Security Group Management': { success: true, failure: false } }, ...settings,
    },
  };
}

/** Noor's laptop at 10:55 on Tuesday 26 January, with the visitor still on it. */
export function noorsLaptop(): PsWorld {
  const helper = 'C:\\Users\\n.haddad\\AppData\\Roaming\\AudioHelper\\audiohelper.exe';
  const w = windowsPc({
    home: {
      AppData: folder({ Local: folder({ Temp: folder({}) }), Roaming: folder({ AudioHelper: folder({ 'audiohelper.exe': file('', { size: 4_386_816, time: '2027-01-26 10:42' }) }, { time: '2027-01-26 10:42' }), Microsoft: folder({}) }) }, { hidden: true }),
      Desktop: folder({ 'Interviews this week.txt': file('Tue 10:30  look at the portfolio of the last candidate\nWed 14:00  first talk, driver coordinator\nThu 09:30  second talk, accounts\n', { time: '2027-01-26 09:12' }) }),
      Downloads: folder({ 'CV_portfolio_link.txt': file('Thank you for your interest!\nMy work is at https://talent-portfolio.example\nIf the page asks, please confirm that you are not a robot.\n', { time: '2027-01-26 10:40' }) }),
    },
    root: { Evidence: folder({}, { time: '2027-01-26 10:54' }) },
    hkcu: { RunMRU: key({ a: 'cmd\\1', b: '\\\\lf-file-01\\Personnel\\1', c: `${lure}\\1`, MRUList: 'cba' }) },
    connections: [
      { local: '0.0.0.0', lport: 135, remote: '0.0.0.0', rport: 0, state: 'Listen', pid: 1012 }, { local: '0.0.0.0', lport: 445, remote: '0.0.0.0', rport: 0, state: 'Listen', pid: 4 },
      { local: '10.20.10.19', lport: 49_714, remote: '10.20.20.40', rport: 5985, state: 'Established', pid: 1520 }, { local: '10.20.10.19', lport: 50_022, remote: '10.20.20.20', rport: 445, state: 'Established', pid: 4 },
      { local: '10.20.10.19', lport: 50_188, remote: '192.0.2.91', rport: 443, state: 'Established', pid: 7312 }, { local: '10.20.10.19', lport: 50_160, remote: '198.51.100.140', rport: 443, state: 'Established', pid: 6204 },
    ],
  });
  const me = 'LANTERNFISH\\n.haddad';
  w.procs.push(
    winProc(6204, 4720, 'msedge', 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe', me, { cpu: 96.4, ws: 214_800, handles: 1730, start: '2027-01-26 10:38:44' }),
    winProc(5832, 4720, 'OUTLOOK', 'C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE', me, { cpu: 58.1, ws: 187_300, handles: 2210, start: '2027-01-26 08:03:30' }),
    winProc(7312, 6480, 'audiohelper', helper, me, { cpu: 7.6, ws: 21_900, handles: 188, start: '2027-01-26 10:43:09', line: `"${helper}" /e` }),
    winProc(6120, 4720, 'powershell', `${sys}\\WindowsPowerShell\\v1.0\\powershell.exe`, me, { cpu: 0.9, ws: 74_200, handles: 610, start: '2027-01-26 10:54:31' }),
  );
  w.tasks.push({ path: '\\', name: 'AudioHelper Update', state: 'Ready', author: me, execute: helper, argument: '', when: 'Every 15 minutes', user: 'n.haddad' });
  w.users.push({ name: 'svc_audio', enabled: true, about: '', lastLogon: null, passwordSet: '2027-01-26 10:44' });
  w.groups.Administrators!.push('LANTERNFISH\\n.haddad', 'LF-WS-019\\svc_audio');
  w.events = () => laptopEvents().filter((e) => e.time >= '2027-01-26 10:49:40' || e.log !== 'Security');
  return w;
}

/** The file server, where Tomasz is signed in and lets you type. */
export function fileServer(): PsWorld {
  const admins = [{ who: 'NT AUTHORITY\\SYSTEM', rights: 'F' as const }, { who: 'BUILTIN\\Administrators', rights: 'F' as const }];
  const sheet = (size: number, time: string) => file('', { size, time });
  const w = windowsPc({
    host: 'LF-FILE-01', user: 'LANTERNFISH\\t.zielinski.adm', homeName: 't.zielinski.adm', now: '2027-01-26 13:10:05', os: 'Microsoft Windows Server 2022 Standard', ad: lanternfishDomain(),
    root: { Evidence: folder({}, { time: '2027-01-26 13:02' }) },
    drives: {
      D: folder({
        Shares: folder({
          Dispatch: folder({ 'Routes January.xlsx': sheet(88_214, '2027-01-25 16:20'), 'Drivers.xlsx': sheet(41_902, '2027-01-22 11:05') }, { acl: [{ who: 'LANTERNFISH\\Domain Users', rights: 'M' }] }),
          Personnel: folder({
            Contracts: folder({ 'Template contract.docx': sheet(52_118, '2026-06-03 10:41') }),
            Interviews: folder({ 'Questions.docx': sheet(23_870, '2026-11-18 09:15') }),
            Payroll: folder({ '2026-12 salaries.xlsx': sheet(131_584, '2026-12-22 15:02'), '2027-01 draft.xlsx': sheet(129_024, '2027-01-25 17:48'), 'bank details.csv': sheet(18_944, '2027-01-12 09:30'), 'READ ME.txt': file('For the new payroll program every user needs write access here.\nPlease remove this after the test!  T.Z., 14 March 2023\n', { time: '2023-03-14 16:55' }) }, { closed: true, acl: [...admins, { who: 'Everyone', rights: 'M' }], time: '2023-03-14 16:55' }),
          }, { closed: true, acl: [...admins, { who: 'LANTERNFISH\\HR-Staff', rights: 'M' }] }),
        }, { closed: true, acl: admins }),
      }, { acl: admins, owner: 'BUILTIN\\Administrators' }),
    },
    memberOf: ['BUILTIN\\Administrators', 'BUILTIN\\Users', 'NT AUTHORITY\\Authenticated Users', 'LANTERNFISH\\Domain Users', 'LANTERNFISH\\Domain Admins'],
    groups: { Administrators: ['LF-FILE-01\\Administrator', 'LANTERNFISH\\Domain Admins', 'LANTERNFISH\\n.haddad'], 'Backup Operators': ['LANTERNFISH\\svc-backup'], 'Remote Desktop Users': [], Users: ['LANTERNFISH\\Domain Users'] },
    users: [{ name: 'Administrator', enabled: true, about: 'Built-in account for administering the computer/domain', lastLogon: '2026-08-17 10:22', passwordSet: '2025-06-14 11:35' }, { name: 'Guest', enabled: false, about: 'Built-in account for guest access to the computer/domain', lastLogon: null, passwordSet: null }],
    settings: { address: { ip: '10.20.20.20', prefix: 24, gateway: '10.20.20.1', dns: '10.20.20.10', dhcp: false, mac: '02-42-0A-14-14-14' } },
  });
  w.shares.push(
    { name: 'Dispatch', path: 'D:\\Shares\\Dispatch', about: 'Routes and drivers', access: [{ who: 'LANTERNFISH\\Domain Users', right: 'Change' }] },
    { name: 'Personnel', path: 'D:\\Shares\\Personnel', about: 'Human resources', access: [{ who: 'LANTERNFISH\\Domain Users', right: 'Change' }, { who: 'BUILTIN\\Administrators', right: 'Full' }] },
  );
  return w;
}

/** The computer Tomasz uses only for administration. */
export const adminDesk = (now = '2027-01-27 09:20:00'): PsWorld => windowsPc({
  host: 'LF-ADM-01', user: 'LANTERNFISH\\t.zielinski.adm', homeName: 't.zielinski.adm', now, ad: lanternfishDomain(),
  memberOf: ['BUILTIN\\Administrators', 'BUILTIN\\Users', 'NT AUTHORITY\\Authenticated Users', 'LANTERNFISH\\Domain Users', 'LANTERNFISH\\Domain Admins'],
  groups: { Administrators: ['LF-ADM-01\\lfadmin', 'LANTERNFISH\\Domain Admins'], 'Backup Operators': [], 'Remote Desktop Users': [], Users: ['LANTERNFISH\\Domain Users'] },
  settings: { features: { 'RSAT-AD-PowerShell': true, GPMC: true }, address: { ip: '10.20.10.112', prefix: 24, gateway: '10.20.10.1', dns: '10.20.20.10', dhcp: true, mac: '02-42-0A-14-0A-70' } },
});
