import type { AlertLab } from './types.ts';

const lab: AlertLab = {
  id: 'the-free-driver', engine: 'alert', title: 'The free printer driver', minutes: 30,
  summary: 'Thursday 18 February, 10:31. On a computer in the warehouse, a program has opened files that belong to the browser. Find out what it was, from what it did.',
  goals: [
    { id: 'look', text: 'Open a piece of evidence', hints: ['The evidence buttons are under the alert.', 'Begin with the process tree. It tells you who started what.', 'Press the button called “Process tree”.'] },
    { id: 'evidence', text: 'Find four pieces of evidence that matter', hints: ['You want to know how it came, what it took, where it went, and whether it stayed.', 'One piece looks calming and proves nothing. Another is only background.', 'Open “Process tree”, “Files it opened”, “Network”, and “Start-up and accounts”.'] },
    { id: 'decide', text: 'Say what kind of malware this was', hints: ['It lived for 22 seconds. What can be done in 22 seconds?', 'It read saved passwords and cookies, sent them out once, and ended itself.', 'Choose the option with the infostealer.'] },
    { id: 'act', text: 'Choose the right first action', hints: ['The program is gone. What is not gone?', 'The stolen cookies still open Daniel’s sessions, from anywhere in the world. A new password alone does not stop that.', 'Choose the option that isolates the computer, ends all sessions, and changes the passwords from another device.'] },
    { id: 'write', text: 'Write a note on which another person could act', hints: ['Imagine that the next shift reads only your note.', 'Which computer, how it got there, what it took, and what you did.', 'Include: LF-WH-011, the driver from an advertisement, saved passwords and cookies, and that you isolated it and ended the sessions.'] },
  ],
  debrief: 'You did not know the name of this program, and you did not need it. Its behaviour told you what it was, and that told you what to do. With an infostealer, the clock does not run on the computer. It runs on the stolen sessions.',
  alert: {
    id: 'LF-2027-0218-02', title: 'A strange program read browser secrets', severity: 'High', time: 'Thu 18 Feb, 10:24',
    rule: 'A program that is not the browser opened the files in which the browser keeps passwords and cookies.',
    facts: [['Computer', 'LF-WH-011, warehouse office'], ['Account', 'd.reyes (Daniel Reyes)'], ['Program', 'lbsync.exe, no signature'], ['Lived for', '22 seconds']],
  },
  needed: 4,
  evidence: [
    {
      id: 'tree', label: 'Process tree', kind: 'log', matters: true,
      body: 'TIME      PROGRAM                  STARTED BY\n10:20:58  chrome.exe               explorer.exe\n10:24:02  LabelDriver_Setup.exe    explorer.exe\n10:24:09  lbsync.exe               LabelDriver_Setup.exe\n10:24:15  label-driver-4.exe       LabelDriver_Setup.exe\n10:24:31  lbsync.exe               ended by itself',
      why: 'The installer brought two programs: the driver that Daniel wanted, and one that nobody mentioned. Something useful with something harmful inside is a **trojan**.',
    },
    {
      id: 'files', label: 'Files it opened', kind: 'log', matters: true,
      body: 'lbsync.exe, in C:\\Users\\d.reyes\\AppData\\Local\\Google\\Chrome\\User Data\n\n10:24:11  read  Local State\n10:24:11  read  Default\\Login Data\n10:24:12  read  Default\\Network\\Cookies\n10:24:14  read  Default\\Web Data\n10:24:19  read  Desktop\\*.txt (3 files)',
      why: '“Login Data” holds the saved passwords, and “Cookies” the open sessions. “Local State” holds the key with which they are protected. It knew exactly where to look.',
    },
    {
      id: 'net', label: 'Network', kind: 'log', matters: true,
      body: 'TIME      PROGRAM      TO                   SENT     RECEIVED\n10:24:26  lbsync.exe   203.0.113.142:443    3.1 MB   0.4 KB\n\nNo other connections by this program.\nNo scan of other computers from LF-WH-011.',
      why: 'One parcel out, and then silence. It did not wait for orders, and it did not look for the next computer. That speaks against a remote control and against a worm.',
    },
    {
      id: 'stay', label: 'Start-up and accounts', kind: 'log', matters: true,
      body: 'Compared with yesterday:\n\nRun keys           no change\nScheduled tasks    no change\nServices           + LabelDriver 4 (signed)\nLocal accounts     no change\nlbsync.exe         deleted itself at 10:24:31',
      why: 'It did not try to stay. It had what it came for. The new service belongs to the real driver.',
    },
    {
      id: 'daniel', label: 'Ask Daniel', kind: 'note', matters: true,
      body: 'You: Daniel, did you install something this morning?\nDaniel: Yes, the driver for the new label printer. I searched for it and took the first result.\nDaniel: It works very well, by the way. Is something wrong?\nYou: Was it the maker’s website?\nDaniel: It looked like it. Now that you ask, above it was written “Sponsored”.',
      why: 'Attackers buy advertisements for popular downloads. This is called malvertising. It also tells you that others may have clicked on the same advertisement.',
    },
    {
      id: 'scan', label: 'Antivirus scan', kind: 'log', matters: false,
      body: 'LF-WH-011, full scan, started 10:40\n\nFiles checked   214,880\nThreats found   0',
      why: 'The program had deleted itself a quarter of an hour earlier. A clean scan tells you what is there now, and not what was there.',
    },
    {
      id: 'pc', label: 'About this computer', kind: 'profile', matters: false,
      body: 'LF-WH-011, warehouse office, shared desk\nWindows 11, updates of 9 February installed\nUsed by Daniel Reyes and two shift leaders',
      why: 'Background. But remember “shared”: the two shift leaders have profiles of their own, and the program ran only as Daniel.',
    },
  ],
  verdicts: [
    { id: 'stealer', label: 'An infostealer: it came inside another program, took passwords and sessions, and left', correct: true, why: 'Yes. It came as a trojan, and its job was stealing. Most malware has two such names: one for how it comes, one for what it does.' },
    { id: 'ransom', label: 'Ransomware that has only just begun', correct: false, why: 'Nothing was encrypted, and it ended by itself. But the stolen passwords may be sold to people who do exactly that.' },
    { id: 'worm', label: 'A worm that spreads through the warehouse', correct: false, why: 'Look at the network. It touched no other computer.' },
    { id: 'none', label: 'False alarm: the scan is clean and the driver works', correct: false, why: 'The driver works because that is the disguise. And the scan came after the program had deleted itself.' },
  ],
  actions: [
    { id: 'contain', label: 'Isolate the computer, end all of Daniel’s sessions, and change the passwords from another device', correct: true, why: 'Yes. The sessions first, because they are open now. The computer stays as it is, as evidence, until you know what else the installer did.' },
    { id: 'pw', label: 'Ask Daniel to change the password on this computer right now', correct: false, why: 'Two mistakes. You cannot trust this computer yet, and the stolen cookies work without any password.' },
    { id: 'wipe', label: 'Wipe the computer at once, and close the alert', correct: false, why: 'The traces would be gone, and the stolen sessions would still be open.' },
    { id: 'delete', label: 'Delete the installer and tell Daniel to be more careful', correct: false, why: 'The installer has done its work already. And blame makes sure that next time nobody tells you anything.' },
  ],
  note: {
    prompt: 'Write four or five sentences for the next shift.',
    checks: [
      { label: 'Which computer or person', test: /LF-WH-011|daniel|reyes/i },
      { label: 'How it got there', test: /driver|advert|sponsored|download|search result/i },
      { label: 'What it took', test: /password|cookie|session|browser data/i },
      { label: 'What you did', test: /\b(isolat\w*|ended|revoked|signed out|changed|reset|blocked)\b/i },
    ],
    example: 'On Thursday 18 February at 10:24, an infostealer ran for 22 seconds on LF-WH-011 as Daniel Reyes. It came inside a label printer driver that Daniel downloaded from a sponsored search result. It read the saved passwords and cookies of the browser and sent 3.1 MB to 203.0.113.142, then deleted itself. It did not stay, and it touched no other computer. I isolated LF-WH-011 at 10:38, ended all sessions of d.reyes, and changed the passwords from another device. Open: has anyone else clicked on the same advertisement, and has anything been done with the sessions since 10:24?',
  },
};

export default lab;
