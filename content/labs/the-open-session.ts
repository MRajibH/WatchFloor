import type { AlertLab } from './types.ts';

const lab: AlertLab = {
  id: 'the-open-session', engine: 'alert', title: 'The password was changed. So how did they get in?', minutes: 30,
  summary: 'It is Thursday 28 January 2027, 08:35. An alert from Entra ID is waiting. It is about Noor again, two days after the laptop was taken off the network.',
  goals: [
    { id: 'look', text: 'Open a piece of evidence', hints: ['The evidence buttons are under the alert.', 'Start with what happened: the sign-in log.', 'Press “Entra sign-in log”.'] },
    { id: 'evidence', text: 'Find the three pieces that explain it', hints: ['Three things matter: how the visitor got past the second factor, what was done on Tuesday, and what the visitor did last night.', 'Compare the word “token” in the sign-in log with the ticket from Tuesday.', 'Open “Entra sign-in log”, “Tuesday’s ticket”, and “What was done last night”.'] },
    { id: 'decide', text: 'Decide how the visitor got in', hints: ['The password was new since Tuesday, 11:20. And nobody was asked for a second factor.', 'Something from before 11:20 still worked at 03:14.', 'Choose the stolen session.'] },
    { id: 'act', text: 'Choose the right first action', hints: ['Which step makes the stolen session worthless?', 'And look at the last line of last night’s log: the visitor added something that would survive your step.', 'Choose the option that ends all sessions, removes the new sign-in method, and resets the password.'] },
    { id: 'write', text: 'Write a note for the case file', hints: ['Say what was used, when, and why the new password did not help.', 'Then say what you did, and what must change in the checklist.', 'Include: Noor, 03:14, the stolen session or token, that you ended all sessions and removed the new method, and that the Tuesday checklist needs a step.'] },
  ],
  debrief: 'A password opens the door once. After that, a session keeps it open, and changing the lock does not throw out a guest who is already inside. In a company with a cloud, “reset the password” is only half of the job: end the sessions, check the sign-in methods, and then reset. Write that into the checklist, today.',
  alert: {
    id: 'LF-2027-0128-01', title: 'Unfamiliar sign-in for a user with a recent incident', severity: 'High', time: 'Thu 28 Jan, 03:16',
    rule: 'A successful sign-in from an address and a device never seen before, for a user who is on the watch list.',
    facts: [['Account', 'n.haddad@lanternfish.example (Noor Haddad)'], ['Time', '03:14:22'], ['Address', '192.0.2.91'], ['Application', 'Office 365 SharePoint Online'], ['Result', 'Success']],
  },
  needed: 3,
  evidence: [
    { id: 'log', label: 'Entra sign-in log', kind: 'log', matters: true, body: 'TIME        ADDRESS       DEVICE         APP          RESULT\n26 Jan 08:03  203.0.113.4   LF-WS-019      Outlook      success\n26 Jan 08:03  203.0.113.4   LF-WS-019      SharePoint   success\n27 Jan 09:02  203.0.113.4   LF-WS-044      Outlook      success\n28 Jan 03:14  192.0.2.91    (none)         SharePoint   success\n\nDetails of the last line\nSign-in type               Non-interactive (a token was used)\nAuthentication requirement Multifactor authentication\nAuthentication details     Previously satisfied\n                           MFA requirement satisfied by claim in the token\nDevice                     Not registered, not compliant', why: 'Nobody typed a password at 03:14, and nobody was asked for a second factor. A token that had already passed both was simply shown again. The address is the one the program on the laptop talked to on Tuesday.' },
    { id: 'ticket', label: 'Tuesday’s ticket', kind: 'note', matters: true, body: 'Tue 26 Jan  LF-WS-019, n.haddad\n10:58  Network cable pulled (Priya)\n11:20  Password reset in Active Directory (Tomasz)\n11:24  New password works in the cloud too\n11:40  Replacement laptop LF-WS-044 handed out\n13:40  Payroll folder and server rights repaired\nOpen:  Did anyone end the cloud sessions?   -', why: 'There it is, the last line. The password was changed, and the open sessions were not ended. Everything the browser had stored on the old laptop still worked.' },
    { id: 'after', label: 'What was done last night', kind: 'log', matters: true, body: 'TIME      ACTION                         DETAIL\n03:14:22  signed in with a token         SharePoint\n03:17:05  searched                       "salary"\n03:19:48  downloaded                     14 files, HR site\n03:26:11  registered security info       Authenticator app, "Pixel 8"\n03:27:02  signed out', why: 'Fourteen files are gone, and then the visitor added a phone of their own as a second factor. With it, they could come back even after you have thrown them out.' },
    { id: 'ask', label: 'Ask Noor', kind: 'note', matters: false, body: 'You: Good morning Noor. Did your phone ask you to approve a sign-in last night?\nNoor: No, nothing. I slept from eleven to six.\nNoor: Is it the same thing as on Tuesday? I am so sorry.\nYou: You called us within ten minutes. That helped more than anything else.', why: 'Useful: no question on the phone means that nobody was tricked into approving. It fits the log, which already says how it happened.' },
    { id: 'mfa', label: 'Report: second factor', kind: 'profile', matters: false, body: 'Accounts with a second factor registered   139 of 140\nMissing                                    temp.harvest (closed yesterday)', why: 'Good news for the company, but no help here. Noor had a second factor, and it was passed on Tuesday morning.' },
  ],
  verdicts: [
    { id: 'token', label: 'A stolen session: a token from the old laptop was used again', correct: true, why: 'Yes. The program had fifteen minutes on Noor’s laptop, and the browser keeps session tokens there. They were stolen before the cable was pulled, and they worked until somebody ended them.' },
    { id: 'guess', label: 'The new password was guessed', correct: false, why: 'Read the sign-in type. No password was used at all.' },
    { id: 'tired', label: 'Noor approved a request on the phone, half asleep', correct: false, why: 'Then the log would show a second factor being asked for at 03:14. It says “previously satisfied”.' },
    { id: 'noor', label: 'It was Noor, working at night', correct: false, why: 'From an unknown device, at the address the malware talked to? Noor was asleep.' },
  ],
  actions: [
    { id: 'all', label: 'End all sessions, remove the new sign-in method, reset the password, and tell Priya', correct: true, why: 'Yes. Ending the sessions makes the stolen token worthless, removing the phone closes the way back, and the new password is for safety. Priya must decide about the fourteen files.' },
    { id: 'again', label: 'Reset the password again', correct: false, why: 'That was done on Tuesday, and it did not help. A token keeps working, and the visitor’s phone would still be registered.' },
    { id: 'mfa', label: 'Switch on the second factor for Noor', correct: false, why: 'It is on. The token had already passed it. This attack goes round the second factor, not through it.' },
    { id: 'block', label: 'Block the address 192.0.2.91 and close the alert', correct: false, why: 'Block it, yes. But the token works from any address, and changing an address takes seconds.' },
  ],
  note: {
    prompt: 'Write four or five sentences for the case file.',
    checks: [
      { label: 'Who and when', test: /(noor|haddad)[\s\S]*0?3[:.]\d\d|0?3[:.]\d\d[\s\S]*(noor|haddad)/i },
      { label: 'What was used', test: /token|session|cookie/i },
      { label: 'What you did', test: /\b(ended?|revoked?|removed?|reset|signed out)\b/i },
      { label: 'What must change', test: /checklist|next time|from now on|in future|add a step|must (also|always)|runbook|playbook/i },
    ],
    example: 'On 28 January at 03:14 someone signed in as Noor Haddad from 192.0.2.91 with a session token stolen from LF-WS-019 on Tuesday. The new password did not help, because the open sessions had not been ended. The visitor downloaded 14 files from the HR site and registered a phone of their own as a second factor. At 08:50 I ended all sessions, removed the phone, reset the password, and told Priya, who will look at the 14 files. From now on, the checklist for a stolen account says: end sessions, check sign-in methods, then reset the password.',
  },
};

export default lab;
