import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'who-was-it', engine: 'sort', mode: 'groups', title: 'Who would do this?', minutes: 20,
  summary: 'Ten short stories from real kinds of cases. Say which kind of attacker fits best, and pay attention to what they want.',
  prompt: 'Ask what the person wants, how patient they are, and how much they can do. You are choosing the most likely kind, and you could be wrong.',
  groups: [{ id: 'crime', label: 'Organised crime' }, { id: 'state', label: 'State-backed group' }, { id: 'hack', label: 'Hacktivists' }, { id: 'inside', label: 'Insider' }, { id: 'kid', label: 'Unskilled attacker' }],
  passMark: 8,
  goals: [
    { id: 'all', text: 'Give all ten stories to somebody', hints: ['There is no time limit.', 'Look for money, for attention, for patience, and for access that was there already.', 'Choose a button for each story until the counter reaches 10.'] },
    { id: 'good', text: 'Get at least 8 right the first time', hints: ['Who wants money talks about it. Who wants attention publishes it. Who wants secrets stays silent.', 'An insider has no need to break in. And an insider can do harm without wanting to.', 'Quiet for months, or sabotage without a demand: state-backed. Ready-made tools against anybody: unskilled. A price: organised crime. A message to the public: hacktivists.'] },
  ],
  debrief: 'In real cases you will often not know who it was, and you can still do your work. The kind of attacker tells you what comes next: criminals come back if the door stays open, spies come back anyway, and an insider needs HR at the table.',
  items: [
    { id: 'a', text: 'All files are locked. A chat window offers a discount for those who pay within 48 hours', answer: 'crime', why: 'A price, a deadline, and customer service. This is a business.' },
    { id: 'b', text: 'Somebody sells access to the VPN of a shipping company in a forum. Two weeks later, other people use it', answer: 'crime', why: 'These sellers are called initial access brokers. Crime has specialists, as every industry does.' },
    { id: 'c', text: 'For 14 months, somebody read the mail of three engineers. Nothing was deleted, and nobody asked for money', answer: 'state', why: 'Patience, a narrow interest, and silence point to espionage.' },
    { id: 'd', text: 'In a water utility, controllers were changed a little. There was no demand and no message', answer: 'state', why: 'Access to infrastructure without any demand is typical for groups that work for a government and prepare for later.' },
    { id: 'e', text: 'The start page of the website now shows a political message, and the group posts a picture of it', answer: 'hack', why: 'The attention is the goal.' },
    { id: 'f', text: 'On the day on which a disputed contract is signed, the website is flooded with traffic. The group announced it the day before', answer: 'hack', why: 'A cause, a date, and an announcement.' },
    { id: 'g', text: 'In the last week at work, somebody who has resigned downloads 9,000 customer records', answer: 'inside', why: 'The access was there already. That is what makes insiders hard to see.' },
    { id: 'h', text: 'A colleague sends the salary list to the wrong address, by mistake', answer: 'inside', why: 'No bad intention, and still a breach. Most insider cases are mistakes.' },
    { id: 'i', text: 'A ready-made tool tries admin/admin on thousands of addresses, one after the other', answer: 'kid', why: 'No choice of victim, no skill, and no plan. It works surprisingly often.' },
    { id: 'j', text: 'A 16-year-old pays ten dollars to a service that knocks a game server offline for an hour', answer: 'kid', why: 'The skill is rented. The harm is real, and so is the crime.' },
  ],
};

export default lab;
