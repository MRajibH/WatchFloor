import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'translate-january', engine: 'sort', mode: 'groups', title: 'Translate January', minutes: 30,
  summary: 'Twelve things that really happened at Lanternfish since January. Give each one its tactic: what did the attacker want at this moment?',
  prompt: 'The tactic is the goal, and not the tool. Ask each time: what did this step give to the attacker?',
  groups: [{ id: 'ia', label: 'Initial Access' }, { id: 'ex', label: 'Execution' }, { id: 'pe', label: 'Persistence' }, { id: 'st', label: 'Stealth' }, { id: 'di', label: 'Defense Impairment' }, { id: 'ca', label: 'Credential Access' }, { id: 'c2', label: 'Command and Control' }, { id: 'im', label: 'Impact' }],
  passMark: 9,
  goals: [
    { id: 'all', text: 'Give all twelve events a tactic', hints: ['There is no time limit. Keep the table of the lesson open.', 'Do not ask “how was it done?” but “what for?”', 'Choose a button for each event until the counter reaches 12.'] },
    { id: 'good', text: 'Get at least 9 right the first time', hints: ['Looking harmless is Stealth. Breaking the alarm system is Defense Impairment.', 'Anything whose prize is a password, a ticket, or a hash is Credential Access. Anything that survives a restart or a new password is Persistence.', 'Calls to the outside for orders are Command and Control. Using a computer for your own purse is Impact.'] },
  ],
  debrief: 'Your January now has the same words as cases all over the world. Look at which tactic came up how often: that is where Lanternfish should look first. In module 11, you will turn such rows into detections.',
  items: [
    { id: 'a', text: '13 January: a mail says that Amara’s mailbox is full, and links to a copy of the sign-in page', answer: 'ia', why: 'The way in: Phishing, Spearphishing Link, `T1566.002`.' },
    { id: 'b', text: '14 January: a new inbox rule moves all mail from the bank to a folder that nobody reads', answer: 'st', why: 'It keeps Amara from noticing: Hide Artifacts, Email Hiding Rules, `T1564.008`.' },
    { id: 'c', text: 'A program is called `kworkerd`, almost like a part of the Linux kernel', answer: 'st', why: 'It hides behind a familiar name: Masquerading, `T1036`.' },
    { id: 'd', text: 'The same program uses 97% of the processor to make coins for a stranger', answer: 'im', why: 'It uses up what belongs to you: Resource Hijacking, Compute Hijacking, `T1496.001`.' },
    { id: 'e', text: 'LF-WH-003 connects to 198.51.100.66 in a fixed rhythm, and sends a few bytes', answer: 'c2', why: 'It reports for duty: Application Layer Protocol, `T1071`.' },
    { id: 'f', text: '20 January, 03:42: one address tries a few passwords on very many accounts', answer: 'ca', why: 'The prize is a password: Brute Force, Password Spraying, `T1110.003`.' },
    { id: 'g', text: '22 January, 02:39: an account with the boring name `sysupdate` appears on the web server', answer: 'pe', why: 'The attacker can come back, even after every password has changed: Create Account, `T1136`.' },
    { id: 'h', text: '26 January, 10:42: Noor pastes a line into the Run window, and PowerShell runs it', answer: 'ex', why: 'Foreign code starts: User Execution, Malicious Copy and Paste, `T1204.004`.' },
    { id: 'i', text: 'A scheduled task starts the program on Noor’s laptop again every 15 minutes', answer: 'pe', why: 'The purpose is to survive a restart, and being stopped: Scheduled Task, `T1053.005`. ATT&CK also lists this technique under two more tactics.' },
    { id: 'j', text: '10:45: Noor’s laptop asks for tickets to five service accounts at once', answer: 'ca', why: 'One of the tickets can be cracked at home: Kerberoasting, `T1558.003`.' },
    { id: 'k', text: '10:49: the Security log of the laptop is emptied', answer: 'di', why: 'It takes the defenders’ eyes away: Clear Windows Event Logs, `T1685.005`. Before April 2026, this had another number.' },
    { id: 'l', text: 'The laptop asks 192.0.2.91 every 15 minutes whether there are orders', answer: 'c2', why: 'The attacker’s line to the laptop: Command and Control.' },
  ],
};

export default lab;
