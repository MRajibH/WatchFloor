import { dir, file } from '../../src/lib/engines/shell/fs.ts';
import { webWorld } from '../datasets/web-server.ts';
import type { TerminalLab } from './types.ts';

const lab: TerminalLab = {
  id: 'who-is-listening', engine: 'terminal', title: 'Check the twin', minutes: 30,
  summary: 'LF-WEB-02 is the twin of the server you just cleaned. If the intruder knew one of them, they probably knew both. Check it from the network side.',
  intro: 'You are now on lf-web-02. According to the documentation, it offers three things to others: SSH on port 22, and the website on ports 80 and 443. The database is for this machine only.',
  world: () => webWorld({
    host: 'lf-web-02',
    root: { opt: dir({ '.telemetry': dir({ helper: file('\u007fELF unknown program', { mode: 0o755, time: 'Jan 22 03:04', size: 48_120 }) }, { time: 'Jan 22 03:04' }) }) },
    tune: (w) => {
      w.procs.splice(-1, 0, { pid: 40211, ppid: 1, user: 'root', cpu: 0.1, mem: 0.3, start: '03:04', command: '/opt/.telemetry/helper --listen 4444' });
      w.sockets.push({ proto: 'tcp', state: 'LISTEN', local: '0.0.0.0:4444', peer: '0.0.0.0:*', process: 'users:(("helper",pid=40211))' }, { proto: 'tcp', state: 'ESTAB', local: '10.20.20.31:49822', peer: '198.51.100.66:80', process: 'users:(("helper",pid=40211))' });
    },
  }),
  goals: [
    { id: 'list', text: 'List every port on which this server is listening', hints: ['The command is ss, for socket statistics.', 'The options -tulpn stand for tcp, udp, listening, program, and numbers.', 'Type `ss -tulpn`.'] },
    { id: 'names', text: 'The programs are missing. Show them as well', hints: ['Linux shows you only your own programs. An administrator sees all.', 'Run the same command with more rights.', 'Type `sudo ss -tulpn`.'] },
    { id: 'port', text: 'Which port is not in the documentation?', hints: ['Cross out 22, 80, and 443. The database uses 5432, and only on 127.0.0.1.', 'One is left.', 'It is 4444.'] },
    { id: 'path', text: 'Find out where the program behind it lives on the disk', hints: ['ss gave you its PID.', 'Look for this number in the list of all processes.', 'Type `ps aux | grep 40211`.'] },
    { id: 'peer', text: 'Is anybody connected right now? Show the open connections with their programs', hints: ['Leave out the l, for listening, and the u.', 'Use sudo to see the programs.', 'Type `sudo ss -tnp`.'] },
    { id: 'local', text: 'Which port can only be reached from this machine itself?', hints: ['Look at the column “Local Address:Port”.', '0.0.0.0 means everyone may knock. 127.0.0.1 means only this machine.', 'It is 5432, the database.'] },
    { id: 'site', text: 'Before you report: is the website itself still fine? Ask for its headers', hints: ['curl fetches a page from the command line.', 'The option -I asks only for the headers.', 'Type `curl -I http://localhost`.'] },
  ],
  checks: {
    list: (r) => r.argv[0] === 'ss' && /0\.0\.0\.0:4444/.test(r.out),
    names: (r) => /0\.0\.0\.0:4444.*helper/.test(r.out),
    path: (r) => /\/opt\/\.telemetry\/helper/.test(r.out) && r.argv[0] !== 'ss',
    peer: (r) => /ESTAB.*198\.51\.100\.66:80.*helper/.test(r.out),
    site: (r) => r.argv[0] === 'curl' && /HTTP\/1\.1 200/.test(r.out),
  },
  answers: { port: { label: 'Which port is not in the documentation?', accept: /^4444$/ }, local: { label: 'Which port can only be reached from this machine?', accept: /^5432$/ } },
  debrief: 'The twin has the same guest, under a slightly different disguise. On this one you found it from the outside in: port, PID, path, connection. That is the way to go when you do not know a name yet. Now there are three affected machines, and it is time to find out how it all began.',
};

export default lab;
