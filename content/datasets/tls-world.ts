import { dir, file } from '../../src/lib/engines/shell/fs.ts';
import type { FsNode, World } from '../../src/lib/engines/shell/types.ts';
import { certs } from './certs.ts';
import { labWorld } from './lab-world.ts';

/** A newer practice computer, with OpenSSL, the roots it trusts, and the Lanternfish servers as they are on that day. */
export function tlsWorld(date: string, home: Record<string, FsNode>, tracking: 'old' | 'new'): World {
  const c = certs;
  const host = (ip: string, name: string) => ({ ip, ms: 12.1, ttl: 58, route: [['10.20.10.1', 'lf-fw-01', 0.4], [ip, name, 12.1]] as [string, string, number][] });
  const base = labWorld();
  return labWorld({
    host: 'lf-lab-02', system: 'Linux lf-lab-02 7.0.0-14-generic x86_64 GNU/Linux', date, home,
    etc: {
      hostname: file('lf-lab-02\n'), 'os-release': file('PRETTY_NAME="Ubuntu 26.04 LTS"\nNAME="Ubuntu"\nVERSION_ID="26.04"\nID=ubuntu\nID_LIKE=debian\n'),
      ssl: dir({ certs: dir({ 'ca-certificates.crt': file(c.rootA.pem) }) }),
    },
    hosts: { ...base.hosts, 'tracking.lanternfish.example': host('203.0.113.11', 'tracking.lanternfish.example'), 'labels.lanternfish.example': { ip: '10.20.20.80', ms: 0.9, ttl: 63, route: [['10.20.10.1', 'lf-fw-01', 0.4], ['10.20.20.80', 'labels.lanternfish.example', 0.9]] } },
    dns: { ...base.dns, records: [...base.dns.records, { name: 'tracking.lanternfish.example', type: 'A', ttl: 300, value: '203.0.113.11' }, { name: 'labels.lanternfish.example', type: 'A', ttl: 300, value: '10.20.20.80' }] },
    tls: {
      certs: Object.values(c), trusted: [c.rootA.pem],
      servers: {
        'portal.lanternfish.example:443': { ip: '203.0.113.10', versions: ['TLSv1.3', 'TLSv1.2'], group: 'X25519MLKEM768', group12: 'X25519', cipher12: 'ECDHE-ECDSA-AES256-GCM-SHA384', chain: [c.portal.pem, c.caE2.pem] },
        'tracking.lanternfish.example:443': { ip: '203.0.113.11', versions: ['TLSv1.3', 'TLSv1.2'], group: 'X25519', group12: 'X25519', cipher12: 'ECDHE-RSA-AES256-GCM-SHA384', chain: [(tracking === 'new' ? c.trackingNew : c.tracking).pem, c.caE5.pem] },
        'labels.lanternfish.example:443': { ip: '10.20.20.80', versions: ['TLSv1.2'], group: '', group12: 'prime256v1', cipher12: 'ECDHE-RSA-AES256-SHA', chain: [c.labels.pem] },
      },
    },
  });
}
