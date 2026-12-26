import type { WebLab } from './types.ts';

const lab: WebLab = {
  id: 'sql-login', engine: 'web', scenario: 'sql-login', title: 'Break it, fix it, prove it', minutes: 30, needsPledge: true,
  summary: 'A pretend sign-in page with a real database behind it, all inside this browser tab. Get in without a password, then repair the code and show that the repair works.',
  goals: [
    { id: 'crash', text: 'Make the database complain by typing one special character', hints: ['The code puts your text between two single quotes.', 'What happens if your text contains a quote itself?', "Type a single quote ' as the username and press Sign in."] },
    { id: 'bypass', text: 'Sign in as `admin` without knowing the password', hints: ['You can close the quote yourself, right after the name.', 'Two dashes start a comment in SQL. The database ignores everything after them.', "Username: admin' -- (with a space after the dashes). The password can be anything."] },
    { id: 'fix', text: 'Switch to the fixed version and show that the same trick now fails', hints: ['Tick “Use the fixed version”.', 'Do not change what you typed. A retest uses exactly the same input.', 'Press Sign in again. The answer should be “Wrong username or password”.'] },
    { id: 'spot', text: 'Find the break-in in the sign-in log, as a defender would', hints: ['Look at the user names in the log. Which one is not a name?', 'It has to be the attempt that succeeded.', "Press Report on the line with admin' -- and result=success."] },
  ],
  debrief: 'You did the full circle of a professional web test: find the flaw, prove it with the smallest possible step, fix the cause, retest with the same input, and work out how a defender would have seen it. That circle is what goes into a report.',
};

export default lab;
