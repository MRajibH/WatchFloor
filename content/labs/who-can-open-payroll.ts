import { fileServer } from '../datasets/windows-pc.ts';
import { access, itemAt } from '../../src/lib/engines/powershell/tree.ts';
import type { PsWorld } from '../../src/lib/engines/powershell/types.ts';
import type { PowerShellLab } from './types.ts';

const payroll = 'D:\\Shares\\Personnel\\Payroll';
const may = (w: PsWorld, who: string) => access(w, payroll).find((a) => a.who === who && !a.deny)?.rights;

const lab: PowerShellLab = {
  id: 'who-can-open-payroll', engine: 'powershell', title: 'Who can open the salaries?', minutes: 40,
  summary: 'The visitor had Noor’s rights for sixteen minutes. Find out what those rights opened on the file server, and close what should never have been open.',
  intro: 'It is Tuesday, 13:10. Tomasz has signed in to the file server LF-FILE-01 with an administrator account and lets you type. The Personnel share is the one that matters today.',
  world: fileServer,
  goals: [
    { id: 'shares', text: 'List the folders that this server shares', hints: ['Shared folders use the protocol SMB, and the command starts with Get-Smb.', 'Get-Command *smb* shows what there is.', 'Type `Get-SmbShare`.'] },
    { id: 'rights', text: 'Show who may do what in the folder `D:\\Shares\\Personnel\\Payroll`, and name the entry that should not be there', hints: ['icacls followed by a path shows the rights. (F) is full control, (M) is change, (R) is read.', 'Type `icacls D:\\Shares\\Personnel\\Payroll`.', 'One line gives the right to change files to every account in the company: `Everyone`.'] },
    { id: 'keep', text: 'Save the present rights in a file in `C:\\Evidence`, so that you can go back', hints: ['icacls can write the rights into a file with /save.', 'The order is: icacls, the folder, /save, the file.', 'Type `icacls D:\\Shares\\Personnel\\Payroll /save C:\\Evidence\\payroll-rights.txt`.'] },
    { id: 'give', text: 'Give the group `HR-Payroll` the right to change files there', hints: ['First give, then take away. Otherwise nobody can prepare the salaries this afternoon.', 'The form is /grant "group:(OI)(CI)M". (OI)(CI) means: also for the files and folders inside. The quotation marks are needed.', 'Type `icacls D:\\Shares\\Personnel\\Payroll /grant "LANTERNFISH\\HR-Payroll:(OI)(CI)M"`.'] },
    { id: 'take', text: 'Take the rights of `Everyone` away', hints: ['The option is /remove:g, where g stands for granted.', 'Write the name of the entry after it.', 'Type `icacls D:\\Shares\\Personnel\\Payroll /remove:g Everyone`.'] },
    { id: 'admins', text: 'List the administrators of this server, and name the account that does not belong there', hints: ['Every Windows computer has a local group called Administrators.', 'Type `Get-LocalGroupMember Administrators`.', 'Two lines are normal: Administrator and Domain Admins. The third is `n.haddad`.'] },
    { id: 'remove', text: 'Take that account out of the group', hints: ['The command begins with Remove-LocalGroupMember.', 'It needs the group, and -Member with the full name.', 'Type `Remove-LocalGroupMember Administrators -Member LANTERNFISH\\n.haddad`.'] },
  ],
  answers: {
    rights: { label: 'Which entry should not be there?', accept: /^(BUILTIN\\)?everyone$/i },
    admins: { label: 'Which account should not be an administrator here?', accept: /^(lanternfish\\)?n\.haddad$/i },
  },
  checks: {
    shares: (r) => r.used.includes('Get-SmbShare') && /Personnel/.test(r.out),
    keep: (r) => Object.values(itemAt(r.world, 'C:\\Evidence')?.children ?? {}).some((f) => /Payroll\nD:.*Everyone/.test(f.content ?? '')),
    give: (r) => may(r.world, 'LANTERNFISH\\HR-Payroll') === 'M',
    take: (r) => may(r.world, 'LANTERNFISH\\HR-Payroll') !== undefined && !may(r.world, 'Everyone'),
    remove: (r) => !r.world.groups.Administrators!.includes('LANTERNFISH\\n.haddad') && r.world.groups.Administrators!.includes('LANTERNFISH\\Domain Admins'),
  },
  debrief: 'Two old favours, both made in a hurry and never undone: “everyone” on the salaries since March 2023, and Noor as an administrator of the server. The visitor did not have to break anything. Write into the incident notes that the payroll files must be treated as seen, because somebody with these rights was inside from 10:42 to 10:58.',
};

export default lab;
