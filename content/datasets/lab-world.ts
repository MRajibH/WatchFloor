import { dir, file } from '../../src/lib/engines/shell/fs.ts';
import type { DirNode, FsNode, World } from '../../src/lib/engines/shell/types.ts';

const mine = { owner: 'trainee', group: 'staff' };

/** The practice computer used by every terminal lab. Each lab adds what it needs. */
export function labWorld(extra: { home?: Record<string, FsNode>; root?: Record<string, FsNode>; etc?: Record<string, FsNode>; tmp?: Record<string, FsNode> } & Partial<Omit<World, 'root' | 'home'>> = {}): World {
  const { home = {}, root = {}, etc = {}, tmp = {}, ...rest } = extra;
  const tree: DirNode = dir({
    bin: dir({}), boot: dir({ 'vmlinuz-6.8.0': file('\u007fELF kernel', { size: 14_952_840 }) }),
    etc: dir({
      hostname: file('lf-lab-01\n'),
      'os-release': file('PRETTY_NAME="Ubuntu 24.04.3 LTS"\nNAME="Ubuntu"\nVERSION_ID="24.04"\nID=ubuntu\nID_LIKE=debian\n'),
      passwd: file('root:x:0:0:root:/root:/bin/bash\nwww-data:x:33:33:www-data:/var/www:/usr/sbin/nologin\ntrainee:x:1000:1000:Trainee:/home/trainee:/bin/bash\nd.reyes:x:1004:1004:Daniel Reyes:/home/d.reyes:/bin/bash\n'),
      group: file('root:x:0:\nadm:x:4:trainee\nsudo:x:27:trainee\nwww-data:x:33:\nstaff:x:1000:\nd.reyes:x:1004:\n'),
      shadow: file('root:*:20467:0:99999:7:::\ntrainee:$y$j9T$notarealhash:20467:0:99999:7:::\n', { mode: 0o640, group: 'shadow' }),
      ...etc,
    }),
    home: dir({ trainee: dir({ 'welcome.txt': file('Welcome to the Lanternfish practice computer.\nNothing you do here can harm a real system.\nType help to see the commands.\n', mine), ...home }, { ...mine, mode: 0o750 }), 'd.reyes': dir({}, { owner: 'd.reyes', mode: 0o750 }) }),
    root: dir({}, { mode: 0o700 }), srv: dir({}), tmp: dir(tmp, { mode: 0o1777 }), usr: dir({ bin: dir({}) }), var: dir({ log: dir({}) }),
    ...root,
  });
  return {
    host: 'lf-lab-01', system: 'Linux lf-lab-01 6.8.0-51-generic x86_64 GNU/Linux', user: 'trainee', uid: 1000, groups: ['staff', 'sudo'], home: '/home/trainee', cwd: '/home/trainee', sudo: true, date: 'Mon Jan 18 09:40:12 2027',
    root: tree,
    procs: [
      { pid: 1, ppid: 0, user: 'root', cpu: 0, mem: 0.1, start: '08:01', command: '/sbin/init' },
      { pid: 412, ppid: 1, user: 'root', cpu: 0, mem: 0.3, start: '08:01', command: '/usr/lib/systemd/systemd-journald' },
      { pid: 731, ppid: 1, user: 'root', cpu: 0, mem: 0.2, start: '08:01', command: '/usr/sbin/cron -f' },
      { pid: 760, ppid: 1, user: 'root', cpu: 0, mem: 0.3, start: '08:01', command: 'sshd: /usr/sbin/sshd -D [listener]' },
      { pid: 802, ppid: 1, user: 'www-data', cpu: 0.2, mem: 0.9, start: '08:01', command: 'nginx: worker process' },
      { pid: 1204, ppid: 760, user: 'trainee', cpu: 0, mem: 0.2, start: '09:38', command: '-bash' },
      { pid: 1290, ppid: 1204, user: 'trainee', cpu: 0, mem: 0.1, start: '09:40', command: 'ps aux' },
    ],
    sockets: [
      { proto: 'tcp', state: 'LISTEN', local: '0.0.0.0:22', peer: '0.0.0.0:*', process: 'users:(("sshd",pid=760))' },
      { proto: 'tcp', state: 'LISTEN', local: '0.0.0.0:80', peer: '0.0.0.0:*', process: 'users:(("nginx",pid=801))' },
      { proto: 'tcp', state: 'ESTAB', local: '10.20.10.60:22', peer: '10.20.10.14:51022', process: 'users:(("sshd",pid=1201))' },
    ],
    interfaces: [{ name: 'eth0', mac: '02:42:0a:14:0a:3c', ip: '10.20.10.60', prefix: 24, ipv6: 'fe80::42:aff:fe14:a3c/64' }],
    gateway: '10.20.10.1',
    neighbours: [{ ip: '10.20.10.1', mac: '02:42:0a:14:0a:01' }, { ip: '10.20.10.14', mac: '02:42:0a:14:0a:0e' }],
    hosts: {
      'lf-fw-01': { ip: '10.20.10.1', ms: 0.4, ttl: 64, route: [['10.20.10.1', 'lf-fw-01', 0.4]] },
      'lf-file-01': { ip: '10.20.20.20', ms: 0.9, ttl: 63, route: [['10.20.10.1', 'lf-fw-01', 0.4], ['10.20.20.20', 'lf-file-01', 0.9]] },
      'portal.lanternfish.example': { ip: '203.0.113.10', ms: 11.8, ttl: 58, route: [['10.20.10.1', 'lf-fw-01', 0.4], ['192.0.2.1', 'gw.isp.example', 3.1], ['192.0.2.77', 'core2.isp.example', 6.6], ['*', '', 0], ['198.51.100.9', 'edge.hosting.example', 11.2], ['203.0.113.10', 'portal.lanternfish.example', 11.8]] },
      'example.com': { ip: '192.0.2.200', ms: 88.4, ttl: 52, route: [['10.20.10.1', 'lf-fw-01', 0.4], ['192.0.2.1', 'gw.isp.example', 3.2], ['192.0.2.80', 'core1.isp.example', 9.8], ['198.51.100.40', 'sea-cable.example', 84.9], ['192.0.2.200', 'example.com', 88.4]] },
    },
    dns: {
      server: '10.20.20.53',
      records: [
        { name: 'lanternfish.example', type: 'A', ttl: 300, value: '203.0.113.10' }, { name: 'lanternfish.example', type: 'MX', ttl: 3600, value: '10 mail.lanternfish.example.' },
        { name: 'lanternfish.example', type: 'NS', ttl: 86400, value: 'ns1.dnshost.example.' }, { name: 'lanternfish.example', type: 'TXT', ttl: 3600, value: '"v=spf1 ip4:203.0.113.25 -all"' },
        { name: 'mail.lanternfish.example', type: 'A', ttl: 300, value: '203.0.113.25' }, { name: 'portal.lanternfish.example', type: 'A', ttl: 300, value: '203.0.113.10' },
        { name: 'www.lanternfish.example', type: 'CNAME', ttl: 300, value: 'lanternfish.example' }, { name: 'example.com', type: 'A', ttl: 300, value: '192.0.2.200' },
      ],
    },
    history: [],
    ...rest,
  };
}
