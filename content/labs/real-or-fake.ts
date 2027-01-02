import type { InboxLab } from './types.ts';

const lab: InboxLab = {
  id: 'real-or-fake', engine: 'inbox', title: 'Seven messages before lunch', minutes: 35,
  summary: 'Five emails, a text message, and a phone call. Look behind each one, mark what is wrong with it, and decide. Two of them are completely harmless.',
  intro: 'It is Wednesday 17 February, and you look after the address to which colleagues send strange messages. Mark only what is a real warning sign, **before** you decide. Your company uses the address `lanternfish.example`.',
  verdicts: [{ id: 'attack', label: 'An attack: report it' }, { id: 'ask', label: 'Not clear: ask in another way' }, { id: 'fine', label: 'Harmless' }],
  passMark: 6,
  goals: [
    { id: 'all', text: 'Decide on all seven messages', hints: ['Choose a message in the list.', 'Open every “Look closer” before you decide. The decision is final until you start again.', 'Mark the signs, press one of the three buttons, and go on with “Next message”.'] },
    { id: 'well', text: 'Get at least 6 decisions right', hints: ['Judge by facts, and not by the mood of the text. A loud message can be real, and a friendly one can be false.', 'Two are harmless. For one, nobody can know from the message alone.', 'Attack: the password, the bank details, the payslip, and the help desk call. Ask in another way: Lucas. Harmless: the training, and the new sign-in.'] },
    { id: 'signs', text: 'Find every sign that decides a case', hints: ['Look at where a link really goes, and where an answer would really go.', 'Look for a wish that somebody could not have: a secret code, a hurry, silence, a new way of contact.', 'Password: sender, link. Bank details: answer address, new account, “do not call”. Lucas: unknown number, the list. Payslip: authentication, QR code. Help desk: the code, “stay on the line”.'] },
    { id: 'fair', text: 'Mark nothing that is harmless', hints: ['A false accusation has a price too: after the third one, nobody listens.', 'A correct address, a link to your own company, and a fact that you can check are not warning signs.', 'Leave these unmarked: all of the training mail, all of the sign-in notice, the passed authentication of the crane company, Lucas’ appointment, the right name on the payslip mail, and the number on the display.'] },
  ],
  debrief: 'Look at the two harmless ones again. One of them sounded alarming, and was true. And the crane company’s mail passed every technical test, because the mailbox itself had been broken into. So the rule is not “find the spelling mistake”. The rule is: look where it leads, and check big wishes in a way that the sender did not choose.',
  messages: [
    {
      id: 'password', kind: 'mail', from: 'IT Service', subject: 'Your password expires TODAY', time: '08:12', to: 'g.lind',
      body: 'Dear user,\n\nYour password expires today at 18:00. After that, your mailbox will be locked and waiting messages will be deleted.\n\nKeep my password\n\nIT Service, Lanternfish Logistics',
      clues: [
        { id: 'sender', label: 'Sender', text: 'IT Service', closer: 'it-service@lanternf1sh.example', sign: true, key: true, why: 'Look at the i in “fish”. It is the digit 1. Somebody has registered a name that looks like yours.' },
        { id: 'link', label: 'Link', text: 'Keep my password', closer: 'https://lanternfish.example.login-check.example/keep', sign: true, key: true, why: 'Read the address from the right, before the first slash. The owner is `login-check.example`. Everything before it is decoration.' },
        { id: 'hurry', label: 'Tone', text: '“today at 18:00 … will be deleted”', sign: true, why: 'A short time and a loss. Pressure is there so that you do not think.' },
        { id: 'user', label: 'Greeting', text: '“Dear user”', sign: true, why: 'Weak, but it fits. Your own IT knows your name. Do not rely on it: many good fakes use the right name.' },
      ],
      verdict: 'attack', why: 'A copied sign-in page is waiting behind the link. Report it, and ask who else has received it.',
    },
    {
      id: 'training', kind: 'mail', from: 'Priya Raman', subject: 'Thursday, 14:00: one hour on strange messages', time: '08:40', to: 'all staff',
      body: 'Hello everybody,\n\non Thursday at 14:00 we look at real messages that reached us in January. Please bring questions. The plan is on the intranet.\n\nTraining plan\n\nIf you cannot come, there is a second date next week.\n\nPriya',
      clues: [
        { id: 'sender', label: 'Sender', text: 'Priya Raman', closer: 'p.raman@lanternfish.example', sign: false, why: 'The right address, letter by letter.' },
        { id: 'auth', label: 'Authentication', text: 'Checked by your mail server', closer: 'spf=pass dkim=pass dmarc=pass header.from=lanternfish.example', sign: false, why: 'Your mail server confirms that this mail really comes from your own domain.' },
        { id: 'link', label: 'Link', text: 'Training plan', closer: 'https://intranet.lanternfish.example/training/2027-02', sign: false, why: 'The owner of this address is your own company.' },
        { id: 'wish', label: 'What it wants', text: 'Come on Thursday, or next week', sign: false, why: 'No password, no money, no hurry.' },
      ],
      verdict: 'fine', why: 'Everything fits. If you report this too, you make the work of the next person harder.',
    },
    {
      id: 'iban', kind: 'mail', from: 'Nordhafen Cranes, Accounts', subject: 'Re: Invoice 4471, new bank details', time: '09:05', to: 'a.okafor',
      body: 'Hello Amara,\n\nthank you for the quick answer yesterday. We have changed our bank. Please pay invoice 4471 (18,240.00) to the new account, which is in the attached letter.\n\nWe are being audited this week and cannot be reached by phone. Please answer by email only.\n\nKind regards\nKatrin Vogt, Nordhafen Cranes',
      clues: [
        { id: 'sender', label: 'Sender', text: 'Nordhafen Cranes, Accounts', closer: 'accounts@nordhafen-cranes.example', sign: false, why: 'This is the real address of the crane company. Amara has written to it for years.' },
        { id: 'auth', label: 'Authentication', text: 'Checked by your mail server', closer: 'spf=pass dkim=pass dmarc=pass header.from=nordhafen-cranes.example', sign: false, why: 'The mail really comes from the crane company’s mail system. That does not say who sat at the keyboard. Here, the mailbox has been broken into, as Amara’s was in January.' },
        { id: 'reply', label: 'Answers go to', text: 'The same sender, it seems', closer: 'Reply-To: nordhafen.accounts@postbox-mail.example', sign: true, key: true, why: 'Whoever answers writes to somebody else. So the real company never sees the conversation.' },
        { id: 'bank', label: 'What it wants', text: 'Pay to a new account', sign: true, key: true, why: 'New bank details are the most expensive sentence in any company’s mail. They always need a check by phone.' },
        { id: 'call', label: 'A condition', text: '“cannot be reached by phone … by email only”', sign: true, key: true, why: 'They close exactly the way in which you would find out.' },
      ],
      verdict: 'attack', why: 'It even continues a real conversation. Call the crane company on the number in your own records, and tell them that somebody is in their mailbox.',
    },
    {
      id: 'lucas', kind: 'text', from: '+00 700 900 145', subject: 'Hi, Lucas here', time: '09:31', to: 'your work phone',
      body: 'Hi, Lucas here. My work phone fell into the harbour, this is a borrowed one. Can you send me the driver list for tomorrow, with the phone numbers? I am at the terminal until noon. Thanks!',
      clues: [
        { id: 'number', label: 'Sender', text: '+00 700 900 145, not in your contacts', sign: true, key: true, why: 'A new number is not proof of a lie. But it is the one thing by which you would have recognised Lucas.' },
        { id: 'list', label: 'What it wants', text: 'Names and phone numbers of the drivers', sign: true, key: true, why: 'Personal data of other people, to a number that nobody knows.' },
        { id: 'where', label: 'What it says', text: '“I am at the terminal until noon”', closer: 'Shared calendar, L. Moreau: harbour terminal, 08:00 to 12:00', sign: false, why: 'True, and easy to check. It can be true because it is Lucas, or because somebody has seen the calendar.' },
      ],
      verdict: 'ask', why: 'It may well be Lucas. Call the work phone, or the terminal, whose number you know. This takes two minutes, and Lucas will understand.',
    },
    {
      id: 'payslip', kind: 'mail', from: 'HR Lanternfish', subject: 'Noor Haddad has shared your new payslip', time: '10:02', to: 'w.brandt',
      body: 'Hello Wim,\n\nyour payslip for February is ready. For your security, it can be opened only on your phone. Scan the code with your camera and sign in with your work account.\n\n[ QR code ]\n\nHR Lanternfish',
      clues: [
        { id: 'auth', label: 'Authentication', text: 'Checked by your mail server', closer: 'spf=fail dkim=none dmarc=fail header.from=lanternfish.example', sign: true, key: true, why: 'The mail claims to come from your own company, and your own mail server says: not from us.' },
        { id: 'qr', label: 'QR code', text: 'A square for your phone', closer: 'https://payslip-view.example/s?u=w.brandt', sign: true, key: true, why: 'A strange address. The code is a picture, so many mail filters do not see it. And it moves you to a phone, where nobody protects you.' },
        { id: 'name', label: 'Names', text: 'Noor Haddad, Wim Brandt', sign: false, why: 'Both are right. Names are on the website and in social networks, so a right name is no proof of anything. It is no warning sign either.' },
      ],
      verdict: 'attack', why: 'Phishing with a QR code is called quishing. The sentence “for your security” is a nice touch.',
    },
    {
      id: 'signin', kind: 'mail', from: 'Lanternfish Portal', subject: 'New sign-in to your account. Was this you?', time: '10:15', to: 'you',
      body: 'We noticed a new sign-in to your account.\n\nTime: 17 February 2027, 10:14\nDevice: Firefox on Linux\nPlace: office, 10.20.10.60\n\nIf this was you, there is nothing to do. If it was not, check your sign-ins at once.\n\nCheck sign-ins',
      clues: [
        { id: 'sender', label: 'Sender', text: 'Lanternfish Portal', closer: 'portal@lanternfish.example, spf=pass dkim=pass dmarc=pass', sign: false, why: 'The right address, confirmed by your mail server.' },
        { id: 'tone', label: 'Tone', text: '“Was this you? … at once”', sign: false, why: 'It sounds alarming, because the subject is serious. Tone alone proves nothing. Here, every fact fits.' },
        { id: 'fact', label: 'What it says', text: 'Firefox on Linux, 10:14', closer: 'You signed in to the portal one minute before this mail, on your practice computer.', sign: false, why: 'You can check this yourself, and it is true.' },
        { id: 'link', label: 'Link', text: 'Check sign-ins', closer: 'https://portal.lanternfish.example/account/sign-ins', sign: false, why: 'Your own portal. And still, the best habit is to type the address yourself.' },
      ],
      verdict: 'fine', why: 'A true message that sounds like a false one. Good systems send such mails, and that is why attackers copy them.',
    },
    {
      id: 'helpdesk', kind: 'call', from: 'Help desk, internal', subject: 'A caller about a virus', time: '11:20', to: 'e.novak',
      body: '“Hello Eva, this is Jan from Tomasz’ team. Your laptop is sending out a virus right now. Please stay on the line, or we have to cut off the whole sales team.\n\nI am sending you a number to your phone. Read it to me, then I can stop it from here.”',
      clues: [
        { id: 'display', label: 'On the display', text: '“Help desk, internal”', sign: false, why: 'No sign of an attack, and no proof either. The number that a phone shows can be faked. Ignore it in both directions.' },
        { id: 'code', label: 'What the caller wants', text: 'The number from your phone', sign: true, key: true, why: 'The caller is signing in as Eva at this moment, and needs her code. Nobody in IT ever needs it.' },
        { id: 'stay', label: 'A condition', text: '“Please stay on the line”', sign: true, key: true, why: 'So that Eva asks nobody. Real colleagues have no problem with a call back.' },
        { id: 'threat', label: 'Tone', text: '“cut off the whole sales team”', sign: true, why: 'Now it is not only about Eva. Shame in front of colleagues is strong pressure.' },
      ],
      verdict: 'attack', why: 'Eva hangs up and calls the help desk on the known number. There is no Jan. And because somebody had got as far as her code, her password is known, so it must be changed.',
    },
  ],
};

export default lab;
