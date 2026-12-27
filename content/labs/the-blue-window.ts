import { noorsLaptop } from '../datasets/windows-pc.ts';
import { itemAt } from '../../src/lib/engines/powershell/tree.ts';
import { Obj, type PsWorld, type Run } from '../../src/lib/engines/powershell/types.ts';
import type { PowerShellLab } from './types.ts';

const has = (r: Run, prop: string, value: string | number) => r.values.some((v) => v instanceof Obj && v.props[prop] === value);
const evidence = (w: PsWorld) => Object.values(itemAt(w, 'C:\\Evidence')?.children ?? {}).map((f) => f.content ?? '').join('\n');

const lab: PowerShellLab = {
  id: 'the-blue-window', engine: 'powershell', title: 'The blue window that flashed', minutes: 40,
  summary: 'Noor’s laptop, thirteen minutes after a blue window flashed on the screen. Find out what is running, where it talks to, and how it comes back.',
  intro: 'It is Tuesday 26 January, 10:55. You sit at LF-WS-019, and PowerShell is open as administrator. Priya stands next to you: “Write down first, touch later. I pull the cable in three minutes.”',
  world: noorsLaptop,
  goals: [
    { id: 'strange', text: 'List only the processes that run from somewhere under `C:\\Users`', hints: ['Get-Process gives the processes. Each one has a property called Path.', 'Send them to Where-Object and compare Path with -like and a star at the end.', "Type `Get-Process | Where-Object Path -like 'C:\\Users\\*'`."] },
    { id: 'run', text: 'Show what was typed into the Run window (Windows + R) on this laptop', hints: ['Windows keeps these lines in the registry, in the part that belongs to the user: HKCU.', 'The key is Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\RunMRU, and Get-ItemProperty reads the values in it.', 'Type `Get-ItemProperty HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Explorer\\RunMRU`.'] },
    { id: 'talk', text: 'Show only the network connections of the strange process', hints: ['The command is Get-NetTCPConnection.', 'Each connection knows the process it belongs to: OwningProcess. You have seen the Id.', 'Type `Get-NetTCPConnection -OwningProcess 7312`.'] },
    { id: 'back', text: 'Find the scheduled task that starts it again and again', hints: ['Get-ScheduledTask lists all jobs. Most of them belong to Windows and lie under \\Microsoft.', "Jobs that programs and people make are often right at the top, where TaskPath is '\\'.", "Type `Get-ScheduledTask -TaskPath '\\'`."] },
    { id: 'hash', text: 'Make the fingerprint of the file', hints: ['You did this in module 1: Get-FileHash.', 'The path is in the property Path of the process.', 'Type `Get-FileHash C:\\Users\\n.haddad\\AppData\\Roaming\\AudioHelper\\audiohelper.exe`.'] },
    { id: 'save', text: 'Save all details of the process as a file in `C:\\Evidence`', hints: ['A process that has ended cannot be asked any more. So save first.', 'Select-Object * keeps all properties, and Export-Csv or Out-File writes them into a file.', 'Type `Get-Process -Id 7312 | Select-Object * | Export-Csv C:\\Evidence\\process.csv -NoTypeInformation`.'] },
    { id: 'stop', text: 'Now stop the process, and switch its scheduled task off', hints: ['Two commands: one for the process, one for the task. The task stays there as evidence.', 'Stop-Process needs the Id, and Disable-ScheduledTask needs the name.', "Type `Stop-Process -Id 7312` and then `Disable-ScheduledTask 'AudioHelper Update'`."] },
  ],
  checks: {
    strange: (r) => has(r, 'Id', 7312) && r.values.length <= 2,
    run: (r) => r.out.includes('talent-portfolio.example/v') && r.used.some((u) => /^Get-Item/.test(u)),
    talk: (r) => r.used.includes('Get-NetTCPConnection') && has(r, 'RemoteAddress', '192.0.2.91') && r.values.length === 1,
    back: (r) => has(r, 'TaskName', 'AudioHelper Update') && r.values.length <= 3,
    hash: (r) => r.used.includes('Get-FileHash') && r.values.some((v) => v instanceof Obj && String(v.props.Path).endsWith('audiohelper.exe')),
    save: (r) => /audiohelper/i.test(evidence(r.world)),
    stop: (r) => /audiohelper/i.test(evidence(r.world)) && !r.world.procs.some((p) => p.id === 7312) && r.world.tasks.some((t) => t.name === 'AudioHelper Update' && t.state === 'Disabled'),
  },
  debrief: 'One pasted line in the Run window fetched a program, the program talked to 192.0.2.91, and a scheduled task would have started it again every 15 minutes. You wrote everything down before you touched it. Priya pulls the cable at 10:58. The next question is no longer “what is it?” but “what could it reach?”',
};

export default lab;
