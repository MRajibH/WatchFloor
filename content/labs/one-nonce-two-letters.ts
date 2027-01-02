import type { StreamLab } from './types.ts';

const lab: StreamLab = {
  id: 'one-nonce-two-letters', engine: 'bench', bench: 'stream', title: 'Two messages under one blanket', minutes: 35, needsPledge: true,
  summary: 'A printer locks its messages with good encryption and makes one small mistake. Read a secret without ever having the key.',
  intro: 'The old label printers at the gates lock their messages with AES and count the nonce up by one each time. At 07:00 there was a power cut. After it, the printer went on with the last number that it had saved. You recorded these six messages on the line. The manual says one more thing: every status message begins with the word STATUS.',
  letters: [
    { id: 'A', time: '05:58', nonce: '4c462d50525400000000008d', box: 'cb43f42381f53287ed9ae484f14d069ee2db58d312b8' },
    { id: 'B', time: '06:20', nonce: '4c462d50525400000000008e', box: '1b59f9b72b7ce9983fac1f2d78c3b6b1f7252b52c49e80879c29b4f3f1' },
    { id: 'C', time: '06:41', nonce: '4c462d50525400000000008f', box: '927c253a121a5520aca40194954e12b97f470d205e209752430a016a4ef19ab61415b46117a174f6' },
    { id: 'D', time: '07:16', nonce: '4c462d50525400000000008f', box: '9269222b670a3a25a5c86e95925314af7f3661265e45e74b2c7e75062390ffc21e1fd8120da164f489d4' },
    { id: 'E', time: '07:40', nonce: '4c462d505254000000000090', box: 'de4a9a0ea252e627ec761983e5c1a2dca85830e832a1e505' },
    { id: 'F', time: '08:05', nonce: '4c462d505254000000000091', box: '2aaf23ed76fdc85ceca7ef2a3651c0aef862e0b2d8928a0cb81eb5e6091c05d5' },
  ],
  pair: ['C', 'D'],
  start: 'STATUS ',
  ask: { label: 'What is the code of the safe in office 2?', accept: /^49[- ]?17[- ]?82$/ },
  fix: {
    prompt: 'The maker of the printer asks what to change. What do you answer?',
    options: [
      { id: 'longer', label: 'Use a longer key', correct: false, why: 'You never touched the key. It could be a kilometre long, and you would have read the message just the same.' },
      { id: 'hide', label: 'Keep the nonce secret', correct: false, why: 'A nonce may be public. It must only never be used twice with the same key. Here the repetition would still show: the first bytes of both messages are the same.' },
      { id: 'fresh', label: 'Agree on a fresh key at every start, so that key and nonce never meet twice', correct: true, why: 'Right. This is what TLS does: a new key for every connection, and a counter that begins at zero. So the best answer is even shorter: do not build it yourself, and use TLS.' },
      { id: 'twice', label: 'Lock every message twice', correct: false, why: 'Twice with the same mistake is still the same mistake. And now it is harder to find.' },
    ],
  },
  goals: [
    { id: 'spot', text: 'Find the two messages that were locked with the same nonce', hints: ['Compare the last two characters of each nonce.', 'The power cut was at 07:00. Look at the last message before it, and the first one after it.', 'Tick messages C and D, and press the button.'] },
    { id: 'begin', text: 'Type the word that you know, and watch the other line', hints: ['Which message is a status message? The manual tells you how it begins.', 'Type into the line of message C. If the other line turns into words, you were right.', 'Type `STATUS ` with a space at the end into message C. Message D then begins with SAFE CO.'] },
    { id: 'secret', text: 'Work your way along, from line to line, until you can read the code', hints: ['Finish the word in the line where you can guess it. Then look at the other line.', 'After SAFE CODE comes OFFICE 2 IS. In the other line, all GATES are CLOSED, and there is a reason.', 'Message C says: `STATUS ALL GATES CLOSED BECAUSE OF STORM`. Type it in completely, and the answer `49-17-82` stands in message D.'] },
    { id: 'repair', text: 'Say how this must be repaired', hints: ['What exactly went wrong? Not the key, and not AES.', 'The same key met the same nonce twice.', 'Choose the answer with the fresh key at every start.'] },
  ],
  debrief: 'You have read a message that was locked with AES, without the key, and with no computer power at all. One repeated number was enough. This has happened to large companies, to Wi-Fi, and to real products. So when you check a system, do not ask “is AES secure?”. Ask: where does the key come from, where does the nonce come from, and what happens after a restart?',
};

export default lab;
