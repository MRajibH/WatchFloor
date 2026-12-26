import { sha256 } from '../../src/lib/engines/sha256.ts';
import { dir, file } from '../../src/lib/engines/shell/fs.ts';
import { labWorld } from '../datasets/lab-world.ts';
import type { TerminalLab } from './types.ts';

const mine = { owner: 'trainee', group: 'staff', time: 'Jan 18 09:12' };
const scanner = 'LABEL-SCANNER 4.2\nbuild 1187\nreads parcel labels\n';
const printer = 'LABEL-PRINTER 2.9\nbuild 640\nprints parcel labels\n';
const list = `# Published by the maker on https://labels.example/downloads\n${sha256(scanner)}  label-scanner-4.2.run\n${sha256(printer)}  label-printer-2.9.run\n`;

const lab: TerminalLab = {
  id: 'check-the-download', engine: 'terminal', title: 'Is this really the file we wanted?', minutes: 12,
  summary: 'Tomasz downloaded two installers from a mirror site. Check both against the fingerprints the maker published.',
  intro: 'The files are in the folder downloads. The maker’s list of SHA-256 fingerprints is in checksums.txt, taken from the maker’s own website.',
  world: () => labWorld({ home: { downloads: dir({ 'checksums.txt': file(list, mine), 'label-scanner-4.2.run': file(scanner, mine), 'label-printer-2.9.run': file(printer.replace('prints parcel labels', 'prints parcel labels\nand sends a copy to 198.51.100.66'), mine) }, mine) } }),
  goals: [
    { id: 'list', text: 'Read the published fingerprints', hints: ['Go into the folder first with cd.', 'Then print the file with cat.', 'Type `cat downloads/checksums.txt`.'] },
    { id: 'hash', text: 'Calculate the fingerprint of both installers', hints: ['The command is sha256sum, followed by a file name.', 'A star stands for “any name”.', 'Type `sha256sum downloads/*.run`.'] },
    { id: 'bad', text: 'Name the file that does not match', hints: ['Compare the first six characters of each line.', 'One pair is the same. One is not.', 'It is the printer installer.'] },
    { id: 'remove', text: 'Rename the bad file so that nobody runs it by mistake', hints: ['Keep it as evidence. Do not delete it.', 'mv renames a file: mv OLD NEW.', 'Type `mv downloads/label-printer-2.9.run downloads/label-printer-2.9.run.DO-NOT-RUN`.'] },
  ],
  checks: {
    list: (r) => /Published by the maker/.test(r.out),
    hash: (r) => r.line.includes('sha256sum') && (r.out.match(/[0-9a-f]{64}\s+.*\.run/g) ?? []).length >= 2,
    remove: (r) => r.argv[0] === 'mv' && r.code === 0 && r.line.includes('label-printer-2.9.run'),
  },
  answers: { bad: { label: 'Which installer does not match the published fingerprint?', accept: /printer/i } },
  debrief: 'One changed line gave a completely different fingerprint. Note where the list came from: the maker’s own site, not the mirror. If both came from the same place, an attacker could simply change both.',
};

export default lab;
