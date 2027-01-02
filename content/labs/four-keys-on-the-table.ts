import type { KeysLab } from './types.ts';

const lab: KeysLab = {
  id: 'four-keys-on-the-table', engine: 'bench', bench: 'keys', title: 'Four keys on the table', minutes: 25,
  summary: 'You have your own two keys and the public keys of Priya and Tomasz. Send a secret, read one, find a forged note, and find out whether a new key is really Priya’s.',
  intro: 'Your browser makes real pairs of keys when this lab opens, so the long numbers are different every time. For each step, ask only one question: **who** should be able to do this? Then take the key that only this person has, or the partner of it.',
  send: 'Gate 3 opens with 4471',
  waiting: 'Your locker is number 12. Priya',
  notes: [
    { id: 'A', text: 'Please open port 22 on the firewall for 203.0.113.90 today.', signed: 'stranger', why: 'Look again. Note A was signed, but with a key that does not belong to Tomasz. A signature alone proves nothing. It must fit the public key of the right person.' },
    { id: 'B', text: 'The server room is closed on Friday from 14:00 to 16:00.', signed: 'tomasz', why: 'Right. Only note B fits the public key of Tomasz. Only he has the private partner, so only he can have signed it, and nobody has changed a letter since.' },
    { id: 'C', text: 'Pay the invoice of the cable supplier to the NEW account.', original: 'Pay the invoice of the cable supplier to the usual account.', signed: 'tomasz', why: 'Look again. Tomasz did sign note C, but with other words in it. Somebody changed it on the way, and so the signature no longer fits.' },
  ],
  goals: [
    { id: 'send', text: 'Lock a message so that only Priya can open it', hints: ['Who must be able to open it? Only Priya. Which key has only Priya? Her private one.', 'So lock it with the partner of that key, which everybody has.', 'Choose “Priya’s public key”.'] },
    { id: 'receive', text: 'Open the message that was sent to you', hints: ['It was locked with your public key.', 'The partner of your public key opens it.', 'Choose “Your own private key”.'] },
    { id: 'prove', text: 'Find the one note that Tomasz really wrote', hints: ['A signature is made with the private key of the writer, and checked with the public one.', 'Check all three with Tomasz’s public key.', 'Only note B has a valid signature. Press “This one is from Tomasz” there.'] },
    { id: 'print', text: 'Decide which of two keys is really Priya’s', hints: ['The call to a number that you know is the proof here. The email proves nothing.', 'Compare the fingerprint from the phone with the two on the table, group by group.', 'The key from the company directory has the same fingerprint. Use that one.'] },
  ],
  debrief: 'Two keys, and two uses. Lock with the public key of the other person, and only they can read it. Sign with your own private key, and everybody can check that it was you. The last step is the one that matters most in real life. All of this mathematics protects nothing if you lock your secret with the key of a stranger. Who says whose key this is? Tomorrow’s lesson answers exactly that.',
};

export default lab;
