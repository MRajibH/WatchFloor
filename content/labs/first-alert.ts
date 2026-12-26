import type { AlertLab } from './types.ts';

const lab: AlertLab = {
  id: 'first-alert',
  engine: 'alert',
  title: 'Work your first alert',
  minutes: 10,
  summary: 'It is Thursday 14 January 2027, 09:12. One alert is waiting. Read the evidence, decide, act, and write it down.',
  goals: [
    { id: 'look', text: 'Open a piece of evidence', hints: ['The evidence buttons are under the alert.', 'Start with the sign-in log. It is the record of what actually happened.', 'Press the button called "Sign-in log".'] },
    { id: 'evidence', text: 'Find the three pieces of evidence that matter', hints: ['Not every piece helps. Ask of each one: does this change what I believe?', 'You want to know what happened, where Amara really is, and what was done after the sign-in.', 'Open "Sign-in log", "Ask Amara", and "After the sign-in".'] },
    { id: 'decide', text: 'Decide whether the alert is real', hints: ['Can both sign-ins be Amara?', 'Amara is at her desk. Someone else knew the password.', 'Choose the option that says this is a real attack.'] },
    { id: 'act', text: 'Choose the right first action', hints: ['The attacker is signed in right now. What stops that fastest, without destroying anything?', 'Changing a password alone does not always end a session that is already open.', 'Choose the option that ends every session, resets the password, and tells Priya.'] },
    { id: 'write', text: 'Write a note that another person could act on', hints: ['Imagine the next shift reads only your note. What must be in it?', 'Say who was affected, when it happened, how you know, and what you did.', 'Include: Amara, 08:47, the address 198.51.100.23 or Lagos, the inbox rule, and that you ended the sessions.'] },
  ],
  debrief: 'You just did triage, the daily work of a SOC analyst: look, decide, act, and record. Everything else in this course makes you faster and more certain at these four steps.',
  alert: {
    id: 'LF-2027-0114-03',
    title: 'One person, two places',
    severity: 'Medium',
    time: 'Thu 14 Jan, 08:49',
    rule: 'The same account signed in from two places that are too far apart for the time between them.',
    facts: [['Account', 'a.okafor (Amara Okafor)'], ['First sign-in', '08:02, Lanternfish office, 10.20.10.14'], ['Second sign-in', '08:47, 198.51.100.23, about 7,000 km away'], ['Result', 'Success']],
  },
  needed: 3,
  evidence: [
    {
      id: 'log', label: 'Sign-in log', kind: 'log', matters: true,
      body: 'TIME      ACCOUNT    ADDRESS         DEVICE         RESULT\n08:02:11  a.okafor   10.20.10.14     LF-WS-014      success\n08:44:52  a.okafor   198.51.100.23   unknown        wrong password\n08:45:09  a.okafor   198.51.100.23   unknown        wrong password\n08:45:31  a.okafor   198.51.100.23   unknown        wrong password\n08:47:03  a.okafor   198.51.100.23   unknown        success',
      why: 'Three wrong passwords, then the right one, from a device nobody has seen before. Amara was already signed in on her own laptop.',
    },
    {
      id: 'ask', label: 'Ask Amara', kind: 'note', matters: true,
      body: 'You: Good morning Amara. Did you sign in from another place just before 9?\nAmara: No, I have been at my desk since 8. Is something wrong?\nAmara: I did get an email yesterday that said my mailbox was full. I signed in on the page it opened.',
      why: 'Amara is in the office. The email yesterday was probably a fake sign-in page that stole the password. Asking the person is quick, and it is often the best evidence.',
    },
    {
      id: 'after', label: 'After the sign-in', kind: 'log', matters: true,
      body: 'TIME      ACCOUNT    ADDRESS         ACTION\n08:48:20  a.okafor   198.51.100.23   opened mailbox\n08:51:47  a.okafor   198.51.100.23   searched mail for "invoice"\n08:53:05  a.okafor   198.51.100.23   created inbox rule "."\n                                     move mail from "bank" to RSS Feeds',
      why: 'The visitor searched for invoices and made a rule that hides mail from the bank. That is how criminals prepare to change payment details without Amara noticing.',
    },
    {
      id: 'laptop', label: 'Laptop updates', kind: 'log', matters: false,
      body: 'DEVICE     OWNER      LAST UPDATE   STATUS\nLF-WS-014  a.okafor   12 Jan 2027   up to date',
      why: "Good to know, but it does not help here. The attacker did not use Amara's laptop.",
    },
    {
      id: 'profile', label: 'Staff profile', kind: 'profile', matters: false,
      body: 'Amara Okafor, Accounts payable\nWorks in the main office, Monday to Friday, 08:00 to 16:30\nApproves supplier payments up to 20,000',
      why: 'Useful background. It tells you why a criminal would want this account. It does not tell you what happened this morning.',
    },
  ],
  verdicts: [
    { id: 'real', label: 'Real attack: someone else is using the account', correct: true, why: 'Yes. Amara is at her desk, the device is unknown, and the visitor is hiding mail from the bank. Analysts call this a **true positive**.' },
    { id: 'false', label: 'False alarm: Amara is probably travelling', correct: false, why: 'Check that against the evidence. Amara told you where she is.' },
    { id: 'unsure', label: 'Not enough information, so close it and wait', correct: false, why: 'Waiting has a cost. If you are unsure, ask for help. Do not close the alert.' },
  ],
  actions: [
    { id: 'contain', label: 'End all sessions, reset the password, and tell Priya', correct: true, why: 'Yes. This puts the attacker out, stops them coming back with the same password, and brings in the security lead. The inbox rule stays in place as evidence until Priya has seen it.' },
    { id: 'password', label: 'Ask Amara to choose a new password after lunch', correct: false, why: 'The attacker is inside now. Also, an open session can survive a password change, so both steps are needed.' },
    { id: 'delete', label: "Delete Amara's account", correct: false, why: 'That would destroy evidence and stop Amara working. Choose the smallest action that stops the harm.' },
    { id: 'block', label: 'Block the address 198.51.100.23 and close the alert', correct: false, why: 'An attacker can change address in seconds. The stolen password would still work.' },
  ],
  note: {
    prompt: 'Write three or four sentences for the next shift.',
    checks: [
      { label: 'Who was affected', test: /amara|okafor/i },
      { label: 'When it happened', test: /\b0?8[:.]\d\d|morning|14 jan/i },
      { label: 'How you know', test: /198\.51\.100\.23|7,?000|unknown device|inbox rule|at (her|the|their) desk|in the office|wrong password/i },
      { label: 'What you did', test: /\b(reset|ended|end|signed out|revoked|told|escalat\w*|informed)\b/i },
    ],
    example: 'At 08:47 on 14 January someone signed in to the account of Amara Okafor (accounts payable) from 198.51.100.23 on an unknown device, after three wrong passwords. Amara was at her desk and entered her password on a fake page yesterday. The visitor searched for invoices and made an inbox rule that hides mail from the bank. I ended all sessions and reset the password at 09:20, and told Priya. Next: remove the rule after Priya has a copy, and warn finance not to accept changed bank details.',
  },
};

export default lab;
