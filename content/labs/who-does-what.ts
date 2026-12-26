import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'who-does-what', engine: 'sort', mode: 'groups', title: 'Who does what?', minutes: 6,
  summary: 'Ten pieces of real work are on the table. Give each one to the right person.',
  prompt: 'Read the task and choose who normally does it. In a small company one person may do several of these.',
  groups: [{ id: 'soc', label: 'SOC analyst' }, { id: 'ir', label: 'Incident responder' }, { id: 'eng', label: 'Security engineer' }, { id: 'pt', label: 'Penetration tester' }, { id: 'grc', label: 'Risk specialist' }],
  passMark: 8,
  goals: [
    { id: 'all', text: 'Give all ten tasks to someone', hints: ['There is no time limit. Read the task twice.', 'Ask: is this watching, responding, building, testing, or governing?', 'Choose a button for each task until the counter reaches 10.'] },
    { id: 'good', text: 'Get at least 8 right the first time', hints: ['Watching belongs to the analyst. Leading an active attack response belongs to the responder.', 'Building and changing systems is engineering. Attacking with permission is testing.', 'Policies, audits, and suppliers belong to the risk specialist.'] },
  ],
  debrief: 'Knowing who does what helps you in two ways: you send work to the right person, and you can say in an interview which job you want and why.',
  items: [
    { id: 'a', text: 'Check 40 alerts during a shift and close the harmless ones with a note', answer: 'soc', why: 'Watching the queue and deciding what is real is the core of the analyst job.' },
    { id: 'b', text: 'Look up whether a suspicious email reached anyone else in the company', answer: 'soc', why: 'Analysts search the logs to see how far something has spread.' },
    { id: 'c', text: 'Lead the call on the night a server is being encrypted', answer: 'ir', why: 'Responders run the work while an attack is happening.' },
    { id: 'd', text: 'Copy the memory of an infected computer before it is switched off', answer: 'ir', why: 'Memory is lost when the power goes off. Collecting evidence is responder work.' },
    { id: 'e', text: 'Connect the logs of a new cloud service to the SIEM', answer: 'eng', why: 'Engineers build and connect the systems that the others use.' },
    { id: 'f', text: 'Turn on MFA for all 140 staff and fix what breaks', answer: 'eng', why: 'Rolling out a control safely is engineering, with a lot of patience.' },
    { id: 'g', text: 'Try to break into the customer portal under a signed agreement', answer: 'pt', why: 'Attacking with permission, in order to find weak spots, is penetration testing.' },
    { id: 'h', text: 'Write a report that shows how three small flaws join into one big one', answer: 'pt', why: "The report is the tester's real product. The attack is only how they get there." },
    { id: 'i', text: 'Ask a new payroll supplier how it protects staff data', answer: 'grc', why: 'Suppliers bring risk with them. Checking them is governance work.' },
    { id: 'j', text: 'Prepare the proof an auditor will ask for next month', answer: 'grc', why: 'Showing that rules are followed is the “compliance” part of governance, risk, and compliance.' },
  ],
};

export default lab;
