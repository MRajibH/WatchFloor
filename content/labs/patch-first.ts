import type { PatchLab } from './types.ts';

const lab: PatchLab = {
  id: 'patch-first', engine: 'patch', title: 'Ten flaws, one week', minutes: 50,
  summary: 'Tomasz’ scanner has printed 214 lines. Ten are left for you. Give each one a deadline, and then write the page that defends your order.',
  intro: 'It is Friday 19 February. All systems and numbers here are invented, but every line is of a kind that you will meet. Try the order “CVSS” first, look at the top of the list, and keep it in mind.',
  goals: [
    { id: 'all', text: 'Give each of the ten flaws a deadline', hints: ['Read the four answers on the right, and not only the numbers.', 'Read the rule from the top, and stop at the first line that fits.', 'Press one of the four buttons for every flaw, until it says 10 of 10.'] },
    { id: 'now', text: 'Put exactly the right ones under “3 days”', hints: ['All of them give full control.', 'Full control and used in attacks, or full control, reachable, and easy to automate.', 'There are four: F-01, F-02, F-04, and F-10.'] },
    { id: 'plan', text: 'Get all ten deadlines right', hints: ['A score of 9.8 does not mean “at once”, and 6.1 does not mean “some day”.', 'Used in attacks without full control: 14 days. Reachable, and one more yes: 14 days.', '3 days: F-01, F-02, F-04, F-10. 14 days: F-05, F-06. 60 days: F-03, F-07. Next upgrade: F-08, F-09.'] },
    { id: 'nopatch', text: 'Decide what to do about the flaw for which no update exists', hints: ['Doing nothing is a decision, too, and you would have to sign it.', 'If the right control is impossible, you need one that stands in for it. You sorted some on Monday.', 'Choose the option with a network of its own.'] },
    { id: 'memo', text: 'Write the memo that defends your order', hints: ['Ingrid has one minute. What is urgent, why, and what may wait?', 'Say why the highest score is not at the top, and what you need from her.', 'Name F-01 or the VPN, say that attackers already use it, say why F-03 with its 9.8 can wait, write “3 days”, and mention the separate network for the cameras.'] },
  ],
  debrief: 'This page is your portfolio piece for module 6. Keep it, with the table. In an interview, “I had ten findings and had to choose” is a better story than any certificate, and the best sentence in it is the one about the 9.8 that can wait.',
  flaws: [
    { id: 'F-01', system: 'Firewall and VPN gateway, LF-FW-01', flaw: 'Anyone can run commands on it, without signing in', cvss: 9.3, epss: 0.91, exploited: true, exposed: true, automatable: true, total: true, why: 'Four times yes. It stands at the edge, and attackers are using it today.' },
    { id: 'F-02', system: 'Windows on 96 laptops', flaw: 'A normal user can become the system itself', cvss: 7.8, epss: 0.12, exploited: true, exposed: false, automatable: false, total: true, why: 'Attackers use it as the second step, after a click like Noor’s. Used in attacks and full control: that is enough.' },
    { id: 'F-03', system: 'Test database, LF-LAB-02, in a network of its own', flaw: 'Anyone who can reach it can run commands on it', cvss: 9.8, epss: 0.004, exploited: false, exposed: false, automatable: true, total: true, why: 'The highest score on the list, on a computer that nobody can reach, with invented data on it, and nobody uses the flaw.' },
    { id: 'F-04', system: 'Customer portal, LF-WEB-01', flaw: 'A crafted request runs code on the server', cvss: 8.7, epss: 0.38, exploited: false, exposed: true, automatable: true, total: true, why: 'Not used in attacks yet. But everybody can reach it, a script can do it, and it gives full control. Do not wait for the “yet”.' },
    { id: 'F-05', system: 'Webmail', flaw: 'A prepared email runs a script in the reader’s browser', cvss: 6.1, epss: 0.55, exploited: true, exposed: true, automatable: false, total: false, why: 'Only “medium” by its score, and attackers are using it. It gives a part, and not full control.' },
    { id: 'F-06', system: 'Customer portal, the part that shrinks pictures', flaw: 'A broken picture makes the portal stop for a minute', cvss: 7.5, epss: 0.02, exploited: false, exposed: true, automatable: true, total: false, why: 'A nuisance that a script could repeat all day. Availability counts, too.' },
    { id: 'F-07', system: 'File server, LF-FILE-01', flaw: 'Somebody with a valid account can take it over', cvss: 8.8, epss: 0.06, exploited: false, exposed: false, automatable: false, total: true, why: 'One yes. It is not reachable from outside and needs an account. Serious, and it can wait for the planned date.' },
    { id: 'F-08', system: 'Six office printers', flaw: 'They tell everybody their version number', cvss: 5.3, epss: 0.002, exploited: false, exposed: false, automatable: false, total: false, why: 'Four times no. It is done with the next regular update, and until then it costs nobody an evening.' },
    { id: 'F-09', system: 'PDF reader on 96 laptops', flaw: 'A prepared file can read a small piece of memory', cvss: 5.5, epss: 0.003, exploited: false, exposed: false, automatable: false, total: false, why: 'Four times no. This program updates itself anyway.' },
    { id: 'F-10', system: 'Recorder for the warehouse cameras', flaw: 'A fixed password in the device opens everything. The maker no longer exists, and there is no update', cvss: 9.8, epss: 0.74, exploited: true, exposed: false, automatable: true, total: true, why: 'The same 9.8 as F-03, and a completely different case: attackers use it, and it sits in the normal network.' },
  ],
  question: {
    prompt: 'F-10 has a deadline of 3 days, and no update exists. What do you do?',
    options: [
      { id: 'island', label: 'Give it a network of its own, allow only the one connection that it needs, look for traces, and order a new one', correct: true, why: 'Right. A **compensating control** now, and a date for the real solution. Within three days, the risk is smaller, even though the flaw is still there.' },
      { id: 'accept', label: 'Accept the risk, because nothing can be done', correct: false, why: 'Something can be done. And only the person who owns the risk may accept it, in writing: Ingrid, and not you.' },
      { id: 'hide', label: 'Take the device out of the scanner, so that the list gets shorter', correct: false, why: 'Then only the list is better. This happens more often than you would believe.' },
      { id: 'off', label: 'Pull the plug today, without telling anybody', correct: false, why: 'The warehouse would have no cameras, and nobody would know why. If switching it off is the right thing, Daniel must decide with you.' },
    ],
  },
  memo: {
    prompt: 'Write to Ingrid, in five to eight sentences: what is urgent, why, what can wait, and what you need from her.',
    checks: [
      { label: 'What comes first', test: /F-0?1\b|vpn|firewall|gateway/i },
      { label: 'Why: attackers already use it, or anyone can reach it', test: /exploited|used in attacks|attackers? (is|are|already|use)|already us|reachable|from the internet/i },
      { label: 'Why the highest score can wait', test: /(F-0?3\b|test database|9\.8)[\s\S]*(wait|later|60 days|not reach|cannot be reached|isolated|nobody)|(wait|later|60 days)[\s\S]*(F-0?3\b|test database|9\.8)/i },
      { label: 'A date or a deadline', test: /\b(3|three) days\b|\b(mon|tues|wednes|thurs|fri)day\b|\b2\d february\b/i },
      { label: 'What happens to the camera recorder', test: /F-10\b|camera|recorder/i },
    ],
    example: 'Ingrid, four of the ten flaws need to be fixed within 3 days. The most urgent one is in our VPN gateway (F-01): attackers already use it, it can be reached from the internet, and it gives full control. The Windows update for the laptops (F-02) and the customer portal (F-04) belong to the same group. The highest score on the list, 9.8 for the test database (F-03), can wait 60 days, because nobody outside can reach that computer and there is no real data on it. For the recorder of the warehouse cameras (F-10) there is no update. We will put it into a network of its own by Monday, and it must be replaced. I need two things from you: a maintenance window for the VPN on Saturday from 06:00 to 08:00, and the decision on a new recorder. We will also check whether somebody has used F-01, F-02, or F-10 against us already.',
  },
};

export default lab;
