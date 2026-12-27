import type { AdObject, Domain, Gpo } from '../../src/lib/engines/powershell/types.ts';
import { random } from '../../src/lib/engines/random.ts';

/**
 * The directory of Lanternfish as it was on Wednesday 27 January 2027.
 * It has the usual problems of a company that grew: people who left, a password
 * in a description, and a service account that is an administrator by accident.
 */
const dn = 'DC=corp,DC=lanternfish,DC=example';
const ou = (name: string, up = dn): string => `OU=${name},${up}`;
const staff = ou('Staff');
const named: [string, string, string, string][] = [
  ['Priya', 'Raman', 'Security lead', 'Security'], ['Tomasz', 'Zielinski', 'IT manager', 'IT'], ['Amara', 'Okafor', 'Accounts payable', 'Finance'], ['Daniel', 'Reyes', 'Warehouse supervisor', 'Warehouse'],
  ['Farhan', 'Karim', 'Software developer', 'IT'], ['Ingrid', 'Solberg', 'Operations director', 'Operations'], ['Noor', 'Haddad', 'Human resources', 'HR'], ['Lucas', 'Moreau', 'Driver coordinator', 'Operations'],
];
// The same thirty people whose sign-ins you meet in the Python and SIEM lessons.
const others: [string, string, string][] = [
  ['Bo', 'Anders', 'Operations'], ['Carla', 'Duarte', 'Finance'], ['Eva', 'Novak', 'Sales'], ['Gustav', 'Lind', 'Warehouse'], ['Hana', 'Osei', 'HR'], ['Jun', 'Tanaka', 'Sales'], ['Kim', 'Meyer', 'Operations'], ['Marta', 'Silva', 'Sales'], ['Oleg', 'Petrov', 'Warehouse'], ['Quan', 'Nguyen', 'IT'],
  ['Rita', 'Costa', 'Finance'], ['Sora', 'Ito', 'Operations'], ['Una', 'Larsen', 'Sales'], ['Vito', 'Rossi', 'Warehouse'], ['Wim', 'Brandt', 'Warehouse'], ['Xin', 'Li', 'Operations'], ['Yusuf', 'Demir', 'Warehouse'], ['Zain', 'Hassan', 'Operations'], ['Alva', 'Berg', 'Finance'], ['Bruno', 'Cruz', 'Warehouse'],
  ['Clara', 'Fischer', 'Sales'], ['Drissa', 'Kone', 'Warehouse'], ['Erin', 'Walsh', 'Sales'], ['Fran', 'Moore', 'Operations'], ['Gil', 'Santos', 'Warehouse'], ['Hugo', 'Wolf', 'Operations'], ['Ilinca', 'Popa', 'Finance'], ['Joon', 'Kim', 'Sales'], ['Karim', 'Ahmed', 'Warehouse'], ['Mads', 'Olsen', 'Operations'],
];
const p = (n: number) => String(n).padStart(2, '0');

export function lanternfishDomain(): Domain {
  const r = random(20270127);
  const user = (given: string, surname: string, department: string, more: Partial<AdObject> = {}): AdObject => ({
    kind: 'user', name: `${given} ${surname}`, sam: `${given[0]!}.${surname}`.toLowerCase(), ou: ou(department === 'Warehouse' ? 'Warehouse' : 'Office', staff), enabled: true, given, surname, department,
    created: `20${r.int(18, 25)}-${p(r.int(1, 12))}-${p(r.int(1, 28))} 09:${p(r.int(0, 59))}`, lastLogon: `2027-01-${r.int(18, 26)} 0${r.int(7, 8)}:${p(r.int(0, 59))}`, passwordSet: `202${r.pick(['5', '6', '6'])}-${p(r.int(1, 12))}-${p(r.int(1, 28))} 08:${p(r.int(0, 59))}`, ...more,
  });
  const plain = (sam: string, place: string, more: Partial<AdObject>): AdObject => ({ kind: 'user', name: sam, sam, ou: place, enabled: true, created: '2018-03-05 10:12', lastLogon: null, passwordSet: null, ...more });
  const group = (sam: string, members: string[], about: string, more: Partial<AdObject> = {}): AdObject => ({ kind: 'group', name: sam, sam, ou: ou('Groups'), enabled: true, created: '2018-03-05 10:20', scope: 'Global', members, about, ...more });
  const builtin = `CN=Users,${dn}`;
  const folder = (name: string, up = dn, about?: string): AdObject => ({ kind: 'organizationalUnit', name, sam: '', ou: up, enabled: true, created: '2018-03-05 10:02', ...(about ? { about } : {}) });
  const computer = (name: string, place: string, os: string, ip: string, more: Partial<AdObject> = {}): AdObject => ({ kind: 'computer', name, sam: `${name}$`, ou: place, enabled: true, created: '2023-05-11 09:00', lastLogon: '2027-01-26 07:58', passwordSet: '2027-01-11 07:58', os, ip, ...more });
  const servers = ou('Servers');
  const desks = ou('Workstations');
  const people = [...named.map(([g, s, title, d]) => user(g, s, d, { title })), ...others.map(([g, s, d]) => user(g, s, d))];
  const noor = people.find((x) => x.sam === 'n.haddad')!;
  noor.lastLogon = '2027-01-26 08:02';
  noor.passwordSet = '2027-01-26 11:20';
  // Farhan forgot a new password last Wednesday, in the SIEM lesson.
  people.find((x) => x.sam === 'f.karim')!.passwordSet = '2027-01-19 16:44';

  return {
    dns: 'corp.lanternfish.example', netbios: 'LANTERNFISH', dn, dc: 'LF-DC-01', mode: 'Windows2016Domain',
    objects: [
      folder('Staff'), folder('Office', staff), folder('Warehouse', staff), folder('Admins'), folder('Service Accounts'), folder('Groups'), folder('Servers'), folder('Workstations'), folder('Disabled'), folder('Domain Controllers'),
      plain('Administrator', builtin, { about: 'Built-in account for administering the computer/domain', lastLogon: '2026-11-02 19:14', passwordSet: '2025-06-14 11:30' }),
      plain('Guest', builtin, { about: 'Built-in account for guest access to the computer/domain', enabled: false }),
      plain('krbtgt', builtin, { about: 'Key Distribution Center Service Account', enabled: false, passwordSet: '2025-06-14 11:52' }),
      ...people,
      plain('t.zielinski.adm', ou('Admins'), { name: 'Tomasz Zielinski (admin)', given: 'Tomasz', surname: 'Zielinski', about: 'Separate account for administration', lastLogon: '2027-01-26 16:31', passwordSet: '2026-10-05 08:40' }),
      plain('p.raman.adm', ou('Admins'), { name: 'Priya Raman (admin)', given: 'Priya', surname: 'Raman', about: 'Separate account for administration', lastLogon: '2027-01-27 08:12', passwordSet: '2026-09-21 09:05' }),
      plain('svc-labels', ou('Service Accounts'), { about: 'Label printing in the warehouse', created: '2019-04-02 14:20', lastLogon: '2027-01-26 05:30', passwordSet: '2019-04-02 14:20', neverExpires: true, spn: ['HTTP/lf-labels-01.corp.lanternfish.example', 'HTTP/lf-labels-01'], encryption: 4 }),
      plain('svc-backup', ou('Service Accounts'), { about: 'Nightly backup', created: '2021-08-16 10:05', lastLogon: '2027-01-26 23:00', passwordSet: '2026-08-17 10:00', neverExpires: true, spn: ['backup/lf-file-01.corp.lanternfish.example'], encryption: 24 }),
      plain('svc-intranet', ou('Service Accounts'), { about: 'Intranet pages', created: '2023-02-06 11:15', lastLogon: '2027-01-26 07:59', passwordSet: '2026-08-17 10:04', neverExpires: true, spn: ['HTTP/intranet.corp.lanternfish.example'], encryption: 24 }),
      plain('svc-monitor', ou('Service Accounts'), { about: 'Watches disks and servers', created: '2022-05-30 13:40', lastLogon: '2027-01-26 10:50', passwordSet: '2026-08-17 10:06', neverExpires: true, spn: ['HTTP/lf-log-01.corp.lanternfish.example'], encryption: 24 }),
      plain('svc-reports', ou('Service Accounts'), { about: 'Database for the monthly reports', created: '2023-09-12 09:25', lastLogon: '2027-01-26 06:00', passwordSet: '2026-08-17 10:08', neverExpires: true, spn: ['MSSQLSvc/lf-file-01.corp.lanternfish.example:1433'], encryption: 24 }),
      plain('svc-scan', ou('Service Accounts'), { about: 'Scanner in the post room. PW: Scan2019! (T.Z.)', created: '2019-11-20 08:30', lastLogon: '2027-01-26 10:55', passwordSet: '2019-11-20 08:30', neverExpires: true }),
      user('Rosa', 'Vance', 'Sales', { created: '2019-02-11 09:03', lastLogon: '2024-06-28 16:12', passwordSet: '2024-03-04 08:10', about: 'Left the company 30 June 2024' }),
      user('Pavel', 'Horak', 'Operations', { created: '2020-09-01 09:00', lastLogon: '2025-11-14 15:47', passwordSet: '2025-08-20 08:55' }),
      plain('temp.harvest', ou('Warehouse', staff), { name: 'Seasonal staff', about: 'Shared account for seasonal staff', created: '2022-09-05 07:30', lastLogon: '2026-10-09 18:02', passwordSet: '2022-09-05 07:30', neverExpires: true }),
      group('Domain Admins', ['Administrator', 't.zielinski.adm', 'IT-Operators'], 'Designated administrators of the domain', { ou: builtin }),
      group('Enterprise Admins', ['Administrator'], 'Designated administrators of the enterprise', { ou: builtin, scope: 'Universal' }),
      group('Domain Users', [], 'All domain users', { ou: builtin }), group('Domain Computers', [], 'All workstations and servers joined to the domain', { ou: builtin }),
      group('Protected Users', [], 'Members of this group are afforded additional protections against authentication security threats', { ou: builtin }),
      group('IT-Operators', ['p.raman.adm', 'Warehouse-IT'], 'Help with servers and accounts'),
      group('Warehouse-IT', ['q.nguyen', 'svc-labels'], 'Printers and scanners in the warehouse'),
      group('HR-Staff', ['n.haddad', 'h.osei'], 'Human resources'), group('HR-Payroll', ['n.haddad', 'a.okafor'], 'People who prepare the salaries'), group('Finance', ['a.okafor', 'c.duarte', 'r.costa', 'a.berg', 'i.popa'], 'Finance department'),
      group('IT-Helpdesk', ['q.nguyen', 'f.karim'], 'First help for users'),
      computer('LF-DC-01', ou('Domain Controllers'), 'Windows Server 2022 Standard', '10.20.20.10', { lastLogon: '2027-01-26 03:10' }),
      computer('LF-FILE-01', servers, 'Windows Server 2022 Standard', '10.20.20.20'), computer('LF-LABELS-01', servers, 'Windows Server 2012 R2 Standard', '10.20.20.61', { created: '2015-02-03 10:11' }),
      computer('LF-WS-014', desks, 'Windows 11 Pro', '10.20.10.14'), computer('LF-WS-018', desks, 'Windows 11 Pro', '10.20.10.18'), computer('LF-WS-019', desks, 'Windows 11 Pro', '10.20.10.19'), computer('LF-WS-027', desks, 'Windows 11 Pro', '10.20.10.27'),
      computer('LF-WH-003', desks, 'Windows 11 IoT Enterprise', '10.20.30.3'),
    ],
    gpos: gpos(),
    policy: { minLength: 8, history: 12, maxAge: 180, lockout: 10, window: 15, complex: true },
  };
}
const gpos = (): Gpo[] => [
  { name: 'Default Domain Policy', id: '31b2f340-016d-11d2-945f-00c04fb984f9', created: '2018-03-05 10:02', modified: '2025-02-03 11:20', status: 'AllSettingsEnabled', links: [dn], settings: [] },
  { name: 'Default Domain Controllers Policy', id: '6ac1786c-016f-11d2-945f-00c04fb984f9', created: '2018-03-05 10:02', modified: '2018-03-05 10:02', status: 'AllSettingsEnabled', links: [ou('Domain Controllers')], settings: [] },
  { name: 'Forward logs to LF-LOG-01', id: 'b41a7f02-8c55-4a0e-9d13-6f2c1e70a981', created: '2026-03-10 14:02', modified: '2026-12-01 10:15', status: 'AllSettingsEnabled', links: [dn], settings: [{ key: 'HKLM\\Software\\Policies\\Microsoft\\Windows\\EventLog\\EventForwarding\\SubscriptionManager', value: '1', data: 'Server=http://lf-log-01.corp.lanternfish.example:5985/wsman/SubscriptionManager/WEC' }] },
  { name: 'Record PowerShell', id: '90de5c17-2f7b-4c60-8a4e-d1b7a3f5e604', created: '2026-05-18 09:40', modified: '2026-05-18 09:52', status: 'AllSettingsEnabled', links: [ou('Workstations')], settings: [{ key: 'HKLM\\Software\\Policies\\Microsoft\\Windows\\PowerShell\\ScriptBlockLogging', value: 'EnableScriptBlockLogging', data: 1 }] },
  { name: 'Warehouse screens', id: 'e5520b9a-7d31-4e88-b7c2-0a94fd3e1b26', created: '2022-02-14 13:05', modified: '2022-02-14 13:30', status: 'AllSettingsEnabled', links: [ou('Warehouse', staff)], settings: [{ key: 'HKCU\\Software\\Policies\\Microsoft\\Windows\\Control Panel\\Desktop', value: 'ScreenSaveTimeOut', data: '600' }] },
];
