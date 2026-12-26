import type { ChecklistLab } from './types.ts';

const lab: ChecklistLab = {
  id: 'protect-yourself', engine: 'checklist', title: 'Lock your own doors', minutes: 40,
  summary: 'Four jobs on your own accounts. You do them outside this page, then tick them off here.',
  intro: 'This page never asks for a password and never sees one. Do each job on your own phone or computer, in the real app. Take your time with the second one, because email protects everything else.',
  goals: [
    { id: 'manager', text: 'Start using a password manager', hints: ['Your phone or browser already has a simple one built in.', 'A separate manager, such as Bitwarden or KeePassXC, works on every device.', 'Install one, create a long main password from four or more random words, and save one account in it.'] },
    { id: 'email', text: 'Protect your main email account with a passkey or MFA', hints: ['Look in the security settings of your email account.', 'Search the settings for “passkey” or “2-step verification”.', 'Choose a passkey if it is offered. If not, choose an authenticator app instead of text messages.'] },
    { id: 'update', text: 'Turn on automatic updates', hints: ['Look in the settings of your computer and your phone.', 'Search the settings for “update”.', 'Switch on automatic updates for the system and for the app store.'] },
    { id: 'backup', text: 'Make one backup you can restore', hints: ['Think of the files you could never replace.', 'A copy on the same laptop does not count.', 'Copy your important files to an outside disk or a cloud service, then open one of the copies to test it.'] },
  ],
  items: [
    { goal: 'manager', steps: ['Choose a password manager: one built into your phone or browser, or a separate app.', 'Create a long main password from four or more random words that have nothing to do with you.', 'Write that main password on paper and keep it somewhere safe at home.', 'Let the manager create a new password for one account you use often.'], done: 'I have a password manager' },
    { goal: 'email', steps: ['Open the security settings of your main email account.', 'Add a passkey if you can. It cannot be typed into a fake page.', 'If there is no passkey option, turn on MFA with an authenticator app.', 'Save the recovery codes in your password manager or on paper.', 'Look at the list of signed-in devices and remove any you do not know.'], done: 'My email is protected' },
    { goal: 'update', steps: ['Open the update settings on your computer and turn on automatic updates.', 'Do the same on your phone.', 'Install anything that is waiting now.'], done: 'Updates are automatic' },
    { goal: 'backup', steps: ['List the files you could never replace, such as photos and study notes.', 'Copy them to an outside disk or a cloud service.', 'Open one file from the copy. A backup you have never tested is only a hope.'], done: 'I tested my backup' },
  ],
  debrief: 'You just applied four controls that companies pay to have in place: unique credentials, strong authentication, patching, and tested backups. You will meet all four again in module 6, with their professional names.',
};

export default lab;
