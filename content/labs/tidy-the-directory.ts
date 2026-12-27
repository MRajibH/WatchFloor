import { adminDesk } from '../datasets/windows-pc.ts';
import { groupsOf, members } from '../../src/lib/engines/powershell/directory.ts';
import { Obj, type PsWorld, type Run } from '../../src/lib/engines/powershell/types.ts';
import type { PowerShellLab } from './types.ts';

const group = (w: PsWorld, sam: string) => w.ad!.objects.find((o) => o.kind === 'group' && o.sam === sam)!;
const admins = (w: PsWorld) => members(w.ad!, group(w, 'Domain Admins'), true).map((m) => m.sam);
const account = (w: PsWorld, sam: string) => w.ad!.objects.find((o) => o.sam === sam)!;
const listed = (r: Run) => r.values.flatMap((v) => (v instanceof Obj ? [String(v.props.SamAccountName ?? v.props.Name ?? '')] : typeof v === 'string' ? [v] : []));
const old = ['r.vance', 'p.horak', 'temp.harvest'];

const lab: PowerShellLab = {
  id: 'tidy-the-directory', engine: 'powershell', title: 'Tidy the directory', minutes: 45,
  summary: 'Nine years of small favours live in Active Directory. Find the administrator nobody knows about, the password in plain sight, and the accounts of people who left.',
  intro: 'It is Wednesday 27 January, 09:20. This is the computer that Tomasz uses only for administration. The approved domain administrators are: Administrator, t.zielinski.adm, and p.raman.adm.',
  world: () => adminDesk(),
  goals: [
    { id: 'admins', text: 'List every domain administrator, also those who get there through other groups', hints: ['The group is called Domain Admins, and the command is Get-ADGroupMember.', 'A group can contain groups. One switch follows them all the way down: -Recursive.', "Type `Get-ADGroupMember 'Domain Admins' -Recursive | Select-Object name, SamAccountName`."] },
    { id: 'path', text: 'Find out which group `svc-labels` belongs to directly', hints: ['Now go the other way: from the account to its groups.', 'The command is Get-ADPrincipalGroupMembership.', 'Type `Get-ADPrincipalGroupMembership svc-labels | Select-Object name`. The answer is `Warehouse-IT`.'] },
    { id: 'cut', text: 'Cut the connection that makes the warehouse team administrators of everything', hints: ['Look who is in Domain Admins, and then who is in IT-Operators.', 'Warehouse-IT was put into IT-Operators. That is the link to remove.', "Type `Remove-ADGroupMember IT-Operators -Members Warehouse-IT -Confirm:$false`."] },
    { id: 'secret', text: 'Find the account that has its password written in its description', hints: ['Descriptions are not shown unless you ask for them: -Properties Description.', 'Filter with Where-Object and -match. The pattern a|b means a or b.', "Type `Get-ADUser -Filter * -Properties Description | Where-Object Description -match 'pw|password' | Select-Object SamAccountName, Description`."] },
    { id: 'clear', text: 'Remove the password from the description, and give the account a new one', hints: ['Everyone in the company could read this for years. So changing the text alone is not enough.', 'Set-ADUser changes the description, and Set-ADAccountPassword -Reset sets a new password.', "Type `Set-ADUser svc-scan -Description 'Scanner in the post room'` and then `Set-ADAccountPassword svc-scan -Reset -NewPassword (Read-Host 'New password' -AsSecureString)`."] },
    { id: 'stale', text: 'List the accounts of people that are still open and have not been used for 90 days', hints: ['There is a command for exactly this: Search-ADAccount.', '90 days are written as 90.00:00:00. The property Enabled says whether an account is open.', 'Type `Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Select-Object SamAccountName, LastLogonDate`.'] },
    { id: 'close', text: 'Close these three accounts, without deleting them', hints: ['Try it with -WhatIf at the end first. It shows what would happen, and does nothing.', 'You can send accounts through the pipe to Disable-ADAccount, or name them one by one.', 'Type `Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled | Disable-ADAccount`.'] },
  ],
  answers: { path: { label: 'Which group is svc-labels a direct member of?', accept: /^(lanternfish\\)?warehouse-it$/i } },
  checks: {
    admins: (r) => r.used.includes('Get-ADGroupMember') && ['svc-labels', 'q.nguyen', 'Administrator'].every((n) => r.out.includes(n)),
    cut: (r) => !admins(r.world).includes('svc-labels') && !admins(r.world).includes('q.nguyen') && ['Administrator', 't.zielinski.adm', 'p.raman.adm'].every((n) => admins(r.world).includes(n)) && groupsOf(r.world.ad!, 'svc-labels').some((g) => g.sam === 'Warehouse-IT'),
    secret: (r) => /Scan2019/.test(r.out) && r.values.length <= 3,
    clear: (r) => !/scan2019/i.test(account(r.world, 'svc-scan').about ?? '') && account(r.world, 'svc-scan').passwordSet!.startsWith('2027-01-27'),
    stale: (r) => old.every((n) => listed(r).includes(n)) && listed(r).length <= 4,
    close: (r) => old.every((n) => !account(r.world, n).enabled) && ['Administrator', 'n.haddad', 't.zielinski.adm', 'svc-labels'].every((n) => account(r.world, n).enabled),
  },
  debrief: 'Five people and programs held the keys to the whole company, and three were approved. Nobody was careless on purpose: a printer needed a group, a group needed a right, and a year later the two met. This check takes ten minutes. Put it into the calendar, every month.',
};

export default lab;
