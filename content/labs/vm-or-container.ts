import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'vm-or-container', engine: 'sort', mode: 'groups', title: 'Virtual machine or container?', minutes: 6,
  summary: 'Eight jobs need a home. Choose the better one for each, and be ready to say why.',
  prompt: 'Which would you choose? Think about how strong the wall must be, and what the job needs.',
  groups: [{ id: 'vm', label: 'Virtual machine' }, { id: 'ct', label: 'Container' }],
  passMark: 7,
  goals: [
    { id: 'all', text: 'Choose a home for all eight jobs', hints: ['Ask first: could this job try to break out?', 'Then ask: does it need its own operating system?', 'Choose a button for each job until the counter reaches 8.'] },
    { id: 'good', text: 'Get at least 7 right the first time', hints: ['Dangerous things need the thicker wall.', 'A different operating system needs its own kernel, so it needs a virtual machine.', 'Small apps that start and stop often fit in containers.'] },
  ],
  debrief: 'The question behind every answer was: what is the wall made of? You will ask it again for cloud servers, phones, and AI agents.',
  items: [
    { id: 'a', text: 'Open an email attachment that is probably malware', answer: 'vm', why: 'You want the thickest wall you can get, and a snapshot to go back to.' },
    { id: 'b', text: 'Run ten copies of the same small web app and add more on busy days', answer: 'ct', why: 'Containers start in moments and use little memory.' },
    { id: 'c', text: 'Try Windows on a computer that runs Linux', answer: 'vm', why: 'Windows needs its own kernel. A container would share the Linux one.' },
    { id: 'd', text: 'Give every developer the same database for testing', answer: 'ct', why: 'One image, the same on every laptop, and thrown away afterwards.' },
    { id: 'e', text: 'Build a practice network with a Windows domain', answer: 'vm', why: 'Full operating systems that sign in to each other.' },
    { id: 'f', text: 'Run a task for two minutes each night, then remove every trace of it', answer: 'ct', why: 'Containers are made to be short-lived.' },
    { id: 'g', text: 'Host two customers who must never be able to reach each other', answer: 'vm', why: 'Cloud providers separate customers with virtual machines for this reason.' },
    { id: 'h', text: 'Start a deliberately weak web app for practice, on a network of its own', answer: 'ct', why: 'You attack the app, not the kernel, so a container is fine. Keep it off your real network.' },
  ],
};

export default lab;
