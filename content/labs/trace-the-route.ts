import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'trace-the-route', engine: 'terminal', title: 'Follow the road', minutes: 12,
  summary: 'The customer portal feels slow today. Find out which way the packets go, and where the time is lost.',
  intro: 'You are on the practice computer in the office. Two tools are enough: ping asks “are you there?”, and traceroute shows every router on the way.',
  world: () => labWorld(),
  goals: [
    { id: 'near', text: 'Check that the office router answers. Its address is 10.20.10.1', hints: ['Always start close and work outwards.', 'ping sends a small “are you there?”.', 'Type `ping 10.20.10.1`.'] },
    { id: 'far', text: 'Check that `portal.lanternfish.example` answers', hints: ['The same command works with a name.', 'Compare the time in ms with the first answer.', 'Type `ping portal.lanternfish.example`.'] },
    { id: 'route', text: 'Show every router between you and the portal', hints: ['The command says what it does: it traces the route.', 'It takes a name or an address.', 'Type `traceroute portal.lanternfish.example`.'] },
    { id: 'silent', text: 'One router on the way does not answer. Which hop number is it?', hints: ['Look for stars instead of a time.', 'The hop number is at the start of the line.', 'It is hop 4.'] },
    { id: 'slow', text: 'Now trace the route to `example.com` and find the hop where the time jumps', hints: ['Run the same command with the other name.', 'Compare each time with the one before it.', 'Type `traceroute example.com`. Between hop 3 and hop 4 the time jumps from about 10 to about 85 ms.'] },
  ],
  checks: {
    near: (r) => r.argv[0] === 'ping' && /10\.20\.10\.1\)/.test(r.out) && /0% packet loss/.test(r.out),
    far: (r) => r.argv[0] === 'ping' && /203\.0\.113\.10/.test(r.out),
    route: (r) => r.argv[0] === 'traceroute' && /203\.0\.113\.10/.test(r.out),
  },
  answers: { silent: { label: 'Which hop on the way to the portal stays silent?', accept: /^(hop\s*)?4$/i }, slow: { label: 'At which hop on the way to example.com does the time jump?', accept: /^(hop\s*)?4$/i } },
  debrief: 'A silent hop in the middle is usually harmless: that router passes traffic on but does not answer questions about itself. The jump of 75 ms was an undersea cable. Distance costs time, and no upgrade can fix that.',
};

export default lab;
