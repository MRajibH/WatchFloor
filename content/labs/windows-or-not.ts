import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'windows-or-not', engine: 'sort', mode: 'groups', title: 'Does this belong to Windows?', minutes: 20,
  summary: 'Twelve programs that were running on computers at Lanternfish this month. Decide which ones are part of normal life, and which ones deserve a closer look.',
  prompt: 'Look at the name, the folder it runs from, and the program that started it. Is this normal, or would you look closer?',
  goals: [
    { id: 'sort', text: 'Sort all twelve programs', hints: ['Ask three questions: is the name right, is the folder right, and is the parent right?', 'svchost.exe lives in C:\\Windows\\System32, and services.exe starts it.', 'Office programs open documents. They have no reason to start PowerShell or a script.'] },
    { id: 'mark', text: 'Get at least 10 right at the first try', hints: ['A real Windows name in the wrong folder is a classic trick.', 'explorer.exe starts what a person clicks. Browsers and Outlook as its children are fine.', 'Look closer at: svchost from Users\\Public, lsass with a wrong parent, scvhost, Word with PowerShell, and a signed-looking helper in AppData.'] },
  ],
  passMark: 10,
  groups: [{ id: 'fine', label: 'Normal' }, { id: 'look', label: 'Look closer' }],
  items: [
    { id: 'a', text: '`svchost.exe` in C:\\Windows\\System32, started by services.exe', answer: 'fine', why: 'Exactly right. Many copies of it run at the same time, because each one carries a group of services.' },
    { id: 'b', text: '`svchost.exe` in C:\\Users\\Public, started by explorer.exe', answer: 'look', why: 'The name is right, and the folder and the parent are both wrong. The real one is started only by services.exe.' },
    { id: 'c', text: '`explorer.exe` in C:\\Windows, one for each person signed in', answer: 'fine', why: 'This is the desktop, the taskbar, and the file window. Its parent, userinit.exe, has already closed.' },
    { id: 'd', text: '`WINWORD.EXE`, which started powershell.exe', answer: 'look', why: 'Word writes letters. A document that starts PowerShell is one of the oldest warning signs there is.' },
    { id: 'e', text: '`lsass.exe` in C:\\Windows\\System32, started by wininit.exe', answer: 'fine', why: 'There is one of these on every Windows computer. It checks passwords.' },
    { id: 'f', text: '`lsass.exe` in C:\\Windows\\Temp, started by cmd.exe', answer: 'look', why: 'There is only one real lsass, in System32, and wininit starts it. A second one is pretending.' },
    { id: 'g', text: '`msedge.exe` in C:\\Program Files (x86)\\Microsoft\\Edge\\Application, started by explorer.exe', answer: 'fine', why: 'Somebody clicked on the browser. It starts further copies of itself, and that is normal too.' },
    { id: 'h', text: '`scvhost.exe` in C:\\Windows\\System32, started by services.exe', answer: 'look', why: 'Read it slowly: scv, not svc. Two letters have changed places, so that a tired eye does not notice.' },
    { id: 'i', text: '`MsMpEng.exe` in ProgramData\\Microsoft\\Windows Defender, using a lot of processor time', answer: 'fine', why: 'This is Microsoft Defender at work. It is often near the top of the list, and people often report it.' },
    { id: 'j', text: '`audiohelper.exe` in a user’s AppData\\Roaming folder, not signed, 40 minutes old', answer: 'look', why: 'Nobody needs administrator rights to write there, so it is a favourite place for malware. Some honest programs do it too. Not signed, and new since this morning, makes it worth your time.' },
    { id: 'k', text: '`spoolsv.exe` in C:\\Windows\\System32, started by services.exe', answer: 'fine', why: 'The print service. Fine on a laptop. On a domain controller, which prints nothing, it should be switched off.' },
    { id: 'l', text: '`powershell.exe`, started by explorer.exe with “-w hidden” in its command line', answer: 'look', why: 'A person who opens PowerShell wants to see it. “-w hidden” means a hidden window, and somebody wanted it to stay unseen.' },
  ],
  debrief: 'Name, folder, parent. With these three questions you find most impostors, without any special tool. You also saw that “look closer” is not the same as “malware”: some honest programs live in AppData. Next, you will ask a computer these questions yourself, and get the answer in one line.',
};

export default lab;
