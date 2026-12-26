import type { SortLab } from './types.ts';

const lab: SortLab = {
  id: 'read-job-post', engine: 'sort', mode: 'groups', title: 'Read a job post like a professional', minutes: 8,
  summary: 'Lanternfish wants a junior SOC analyst. Sort the lines of the post into what you must show, what helps, and what is only decoration.',
  prompt: 'Each line comes from the post. How should you treat it?',
  groups: [{ id: 'must', label: 'Show proof of this' }, { id: 'plus', label: 'Helps, not required' }, { id: 'noise', label: 'Just decoration' }],
  passMark: 7,
  goals: [
    { id: 'all', text: 'Sort all eight lines', hints: ['Words matter: “must”, “you will”, “nice to have”.', 'A line that describes the daily work is a requirement, even without the word “must”.', 'Choose a button for each line until the counter reaches 8.'] },
    { id: 'good', text: 'Get at least 7 right the first time', hints: ['“Preferred” and “a plus” mean you can apply without it.', 'If a line would fit any job in any company, it is decoration.', 'Must: shift work, clear writing, logs, networking basics. Helps: Python, Security+.'] },
  ],
  debrief: 'Most posts hold four or five real requirements. Put your proof for those at the top of your CV. In module 16 you will do this with real posts, and the job toolkit has a tool that helps.',
  items: [
    { id: 'a', text: '“You will monitor alerts and investigate suspicious activity in our SIEM”', answer: 'must', why: 'This is the job. Show your triage write-ups.' },
    { id: 'b', text: '“Understanding of TCP/IP, DNS, and HTTP”', answer: 'must', why: 'Almost every interview for this role tests these. Module 2 covers them.' },
    { id: 'c', text: '“Able to write clear, short incident notes”', answer: 'must', why: 'Easy to overlook and easy to prove. Link to one of yours.' },
    { id: 'd', text: '“Some experience with Python is a plus”', answer: 'plus', why: '“A plus” means apply anyway. But since so many posts mention it, one small tool on GitHub makes you stand out.' },
    { id: 'e', text: '“Security+ or similar preferred”', answer: 'plus', why: 'Preferred is not required. It can still help you past the first filter.' },
    { id: 'f', text: '“Willing to work shifts, including nights”', answer: 'must', why: 'They mean it. Decide honestly before you apply.' },
    { id: 'g', text: '“You are a rock star who thrives in a dynamic environment”', answer: 'noise', why: 'It could describe any job. You do not need to answer it.' },
    { id: 'h', text: '“We are a leading innovator in smart logistics solutions”', answer: 'noise', why: 'Marketing. Read their website instead to learn what they really do.' },
  ],
};

export default lab;
