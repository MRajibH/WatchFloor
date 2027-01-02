import { sha256 } from '../../src/lib/engines/sha256.ts';
import { dir, file, lookup } from '../../src/lib/engines/shell/fs.ts';
import type { World } from '../../src/lib/engines/shell/types.ts';
import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const ports = ['Hamburg', 'Rotterdam', 'Gdansk', 'Bilbao', 'Oslo', 'Tallinn', 'Porto', 'Genoa'];
const rates = (version: number, rows = 8) => `port,rate_eur,valid_from\n${ports.slice(0, rows).map((p, i) => `${p},${410 + i * 37 + version},2027-02-01`).join('\n')}\n`;
const customers = 'id,name,city\n1,Nordhafen Cranes,Hamburg\n2,Baltic Paper,Gdansk\n3,Porto Cork,Porto\n';
const good = rates(3);
/** One bit has flipped on the disk: the digit 8 has become the letter x. The size is the same as before. */
const damaged = good.replace('Gdansk,487', 'Gdansk,4x7');
const empty = 'port,rate_eur,valid_from\n';
const store = { owner: 'backup', group: 'staff' };

/** One night: two files, and the list of fingerprints that was written at the same time. */
const night = (day: string, rate: string, onDisk = rate) => dir({
  'rates.csv': file(onDisk, { ...store, time: `Feb ${day} 23:00` }), 'customers.csv': file(customers, { ...store, time: `Feb ${day} 23:00` }),
  'SHA256SUMS': file(`${sha256(rate)}  rates.csv\n${sha256(customers)}  customers.csv\n`, { ...store, time: `Feb ${day} 23:01` }),
}, { ...store, time: `Feb ${day} 23:01` });
const restored = (w: World) => { const f = lookup(w, '/home/trainee/restored/rates.csv'); return 'node' in f && f.node.type === 'file' ? f.node.content : null; };

const lab: TerminalLab = {
  id: 'restore-the-rates', engine: 'terminal', title: 'Prove that we can restore', minutes: 35,
  summary: 'The list with the freight rates is empty since Tuesday afternoon. Three backups are there. Find out which of them is any good, and bring the file back.',
  intro: 'It is Wednesday 24 February, 10:05. The file rates.csv was emptied on Tuesday 23 February at 17:00, by a mistake in an import. The backups run every night at 23:00 and are in /srv/backups. Each folder holds a list of fingerprints, SHA256SUMS, written in the same minute as the backup.',
  world: () => labWorld({
    date: 'Wed Feb 24 10:05:30 2027',
    home: { restored: dir({}, { owner: 'trainee', group: 'staff', time: 'Feb 24 10:02' }) },
    root: { srv: dir({ backups: dir({ '2027-02-21': night('21', good), '2027-02-22': night('22', good, damaged), '2027-02-23': night('23', empty) }, { ...store, time: 'Feb 23 23:01' }) }) },
  }),
  goals: [
    { id: 'look', text: 'List the backups, with the size of each `rates.csv`', hints: ['ls -l shows sizes. A star stands for any folder name.', 'The path is /srv/backups/*/rates.csv.', 'Type `ls -l /srv/backups/*/rates.csv`.'] },
    { id: 'newest', text: 'Look into the newest backup: does it hold what you need?', hints: ['It was made on the 23rd at 23:00. The file was emptied at 17:00.', 'cat shows the content.', 'Type `cat /srv/backups/2027-02-23/rates.csv`. Only the first line is there. The backup has saved the mistake.'] },
    { id: 'check', text: 'Check the backup of the 22nd against its own fingerprints', hints: ['sha256sum can check a whole list at once, with the option -c. The names in the list count from the folder in which you are.', 'So go into the folder first.', 'Type `cd /srv/backups/2027-02-22` and then `sha256sum -c SHA256SUMS`.'] },
    { id: 'good', text: 'Find the newest backup that is complete and undamaged, and prove it', hints: ['The 23rd is empty and the 22nd is damaged.', 'Check the next older one in the same way.', 'Type `cd /srv/backups/2027-02-21` and then `sha256sum -c SHA256SUMS`.'] },
    { id: 'restore', text: 'Restore the good `rates.csv` into the folder `restored` in your home folder', hints: ['Not over the broken file. First to a place beside it, so that somebody can look at it.', 'cp copies. ~ is your home folder.', 'Type `cp /srv/backups/2027-02-21/rates.csv ~/restored/rates.csv`.'] },
    { id: 'hours', text: 'How many hours of work on this file are lost?', hints: ['From the moment of the good copy to the moment at which the file broke.', 'From Sunday the 21st, 23:00, to Tuesday the 23rd, 17:00.', 'One whole day and 18 hours: `42`.'] },
  ],
  checks: {
    look: (r) => r.argv[0] === 'ls' && ['21', '22', '23'].every((d) => r.out.includes(`2027-02-${d}/rates.csv`)) && /\b\d+ Feb 23/.test(r.out),
    newest: (r) => ['cat', 'head', 'tail', 'less', 'wc', 'diff'].includes(r.argv[0]!) && r.code <= 1 && /2027-02-23|rates\.csv/.test(r.line) && (r.line.includes('2027-02-23') || r.world.cwd.endsWith('2027-02-23')),
    check: (r) => /rates\.csv: FAILED$/m.test(r.out),
    good: (r) => /rates\.csv: OK/.test(r.out) && r.world.cwd.endsWith('2027-02-21'),
    restore: (r) => restored(r.world) === good,
  },
  answers: { hours: { label: 'How many hours of changes to this file are lost?', accept: /^42( ?h(ours)?)?$/i } },
  debrief: 'Three backups, and one that worked. The newest had saved the mistake, and the second had been damaged on the disk. Nobody had noticed, because nobody had ever tried. Two things go to Priya: 42 hours are lost although the promise was 24, and from now on a restore test is done every month, and not on the day on which you need it.',
};

export default lab;
