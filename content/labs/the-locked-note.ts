import type { SealLab } from './types.ts';

const lab: SealLab = {
  id: 'the-locked-note', engine: 'bench', bench: 'seal', title: 'Lock it, change it, open it', minutes: 25,
  summary: 'Work with real AES in your browser. Lock a message, damage it, see why an old way of locking gives secrets away, and open a note from Tomasz.',
  intro: 'This is the crypto bench. Every button calculates with real cryptography, the same that protects your bank. The long numbers are written in hex, as you know it from module 1: two characters are one byte.',
  repeats: 'SALARY 3200 EUR SALARY 3200 EUR SALARY 4100 EUR ',
  note: {
    from: 'Tomasz has left a locked note for you. He read the key to you over the phone, so nobody who sees the note has it. AES-GCM was used.',
    key: '7c1e0b52d94f8a6633e07f21b8c45d9a10f6e3742b8d5c9fa1e6470d3b925ec8',
    box: { nonce: '5f0a91c37be2d84610a7c3e9', box: '1bacee48a67fe1da60277f093e9a53ebd95714af4cb5a0636f3e0543732ba97ca33deb1f2a609a0e30', tag: 'c2b2931d9389e4e04833eba82f011bac' },
    label: 'In which locker is the spare key for gate 3?', accept: /^(locker )?27\.?$/i,
  },
  goals: [
    { id: 'open', text: 'Lock a message, carry it to the lock, and open it again with the same key', hints: ['Start at the top with the button “Lock it”.', 'Below the locked message is a button that fills the four fields for you.', 'Press “Lock it”, then “Carry it to the lock”, and then “Open it”.'] },
    { id: 'change', text: 'Change one single character of the locked text, and try to open it', hints: ['Carry a message to the lock again. Then click into the field “Locked text”.', 'Replace one character with another one from 0 to 9 or a to f. The length must stay the same.', 'If the text begins with 4, make it a 5, and press “Open it”. It is refused, and that is what you wanted to see.'] },
    { id: 'twice', text: 'Lock exactly the same message twice with the same key, and compare the two results', hints: ['Do not change the message, and do not make a new key.', 'Press “Lock it” two times.', 'Press “Lock it” again without touching anything else. The nonce is new each time, and so the locked text is a different one.'] },
    { id: 'pattern', text: 'Lock the salary list the old way, and find the two blocks that are the same', hints: ['Scroll to “The old way”.', 'The message in the field is ready. Each line in it is 16 characters long.', 'Press “Lock it the old way”. Block 1 and block 2 are the same, so two people earn the same. You know that without any key.'] },
    { id: 'note', text: 'Open the note from Tomasz', hints: ['All four values are below the text. You need every one of them.', 'The button under the note puts them into the fields of the part “Open a message”.', 'Press it, scroll up, and press “Open it”. The answer is `27`.'] },
  ],
  debrief: 'You have seen all three promises of modern encryption. Without the key, nobody can read it. If anything was changed, it does not open at all. And the same message never looks the same twice. The old way breaks the third promise, and that alone was enough to tell you who earns the same. You did not have to break AES for it. Almost nobody ever does.',
};

export default lab;
