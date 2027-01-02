import { adminDesk } from '../datasets/windows-pc.ts';
import { file, itemAt, put } from '../../src/lib/engines/powershell/tree.ts';
import type { PowerShellLab } from './types.ts';

/** What the sign-in service exported on Monday 22 February: one line per account. */
export const report = `Account,Department,Admin,Method,LastSignIn
p.raman.adm,Security,yes,security key,2027-02-22
t.zielinski.adm,IT,yes,app code,2027-02-22
helpdesk.adm,IT,yes,text message,2027-02-19
emergency-1,IT,yes,security key,2027-01-29
p.raman,Security,no,passkey,2027-02-22
t.zielinski,IT,no,passkey,2027-02-22
f.karim,IT,no,passkey,2027-02-22
a.okafor,Finance,no,passkey,2027-02-22
c.duarte,Finance,no,app code,2027-02-22
i.solberg,Operations,no,text message,2027-02-21
l.moreau,Operations,no,app code,2027-02-22
n.haddad,HR,no,app code,2027-02-22
h.osei,HR,no,app code,2027-02-19
d.reyes,Warehouse,no,app code,2027-02-22
g.lind,Warehouse,no,none,2027-02-22
w.brandt,Warehouse,no,none,2027-02-20
y.demir,Warehouse,no,none,2027-02-22
e.novak,Sales,no,app code,2027-02-22
j.tanaka,Sales,no,text message,2027-02-22
warehouse-tablet,Warehouse,no,none,2027-02-22
`;
const names = (text: string) => report.trim().split('\n').slice(1).map((l) => l.split(',')[0]!).filter((n) => new RegExp(`(^|[\\s",:])${n.replace(/[.]/g, '\\.')}(?=$|[\\s",])`, 'm').test(text));
const exactly = (text: string, want: string[]) => names(text).join() === want.join();
const weakAdmins = ['t.zielinski.adm', 'helpdesk.adm'];
const nobody = ['g.lind', 'w.brandt', 'y.demir', 'warehouse-tablet'];

const lab: PowerShellLab = {
  id: 'who-has-no-mfa', engine: 'powershell', title: 'Who still signs in with a password alone?', minutes: 35,
  summary: 'Tomasz has exported which second step each account uses. Find the gaps, and decide who gets a new sign-in first.',
  intro: 'It is Monday 22 February. You sit at LF-ADM-01, and the export is in the file mfa-report.csv. The column Method says what each account uses in addition to the password, or instead of it.',
  world: () => { const w = adminDesk('2027-02-22 09:30:00'); put(w, `${w.home}\\mfa-report.csv`, file(report, { time: '2027-02-22 08:55' })); return w; },
  goals: [
    { id: 'read', text: 'Show the whole report as a table', hints: ['A CSV file is a table in a text file. PowerShell can turn each line into an object.', 'Import-Csv reads it. Format-Table shows it.', 'Type `Import-Csv .\\mfa-report.csv | Format-Table`.'] },
    { id: 'count', text: 'Count how many accounts use each method', hints: ['You have used the command for this with services and with events.', 'Group-Object counts objects that share a value.', 'Type `Import-Csv .\\mfa-report.csv | Group-Object Method`.'] },
    { id: 'none', text: 'Show only the accounts that have no second step at all', hints: ['Their Method is the word none.', 'Where-Object keeps what fits.', 'Type `Import-Csv .\\mfa-report.csv | Where-Object Method -eq "none"`.'] },
    { id: 'admins', text: 'Show the administrators who could fall for a fake sign-in page', hints: ['Two conditions: Admin is yes, and the method is one that a fake page can pass on.', 'Only a passkey or a security key cannot be passed on. So you look for everything else: -notin.', 'Type `Import-Csv .\\mfa-report.csv | Where-Object { $_.Admin -eq "yes" -and $_.Method -notin "passkey", "security key" }`.'] },
    { id: 'first', text: 'Which account should get a security key today?', hints: ['It is an administrator.', 'Of the two that are left, one uses the weakest method of all.', 'It is `helpdesk.adm`: an administrator whose codes come by text message.'] },
    { id: 'save', text: 'Save the list of accounts without any second step as `todo.csv`', hints: ['You have already written the search. Add one more step at the end.', 'Export-Csv writes objects into a table file.', 'Type `Import-Csv .\\mfa-report.csv | Where-Object Method -eq "none" | Export-Csv .\\todo.csv -NoTypeInformation`.'] },
  ],
  checks: {
    read: (r) => names(r.out).length === 20 && /Method/.test(r.out),
    count: (r) => /Count/.test(r.out) && /^\s*4\s+none\b/m.test(r.out) && /^\s*7\s+app code\b/m.test(r.out),
    none: (r) => exactly(r.out, nobody),
    admins: (r) => exactly(r.out, weakAdmins),
    save: (r) => exactly(itemAt(r.world, `${r.world.home}\\todo.csv`)?.content ?? '', nobody),
  },
  answers: { first: { label: 'Which account should get a security key today?', accept: /^helpdesk\.adm$/i } },
  debrief: 'Three findings, and each has its own answer. The help desk administrator gets a security key today. The three colleagues in the warehouse have no phone at work, so an app is no solution for them, and a security key on the badge is. And the tablet is not a person at all: a shared device needs a rule of its own, such as “only from the warehouse, only this one app”.',
};

export default lab;
