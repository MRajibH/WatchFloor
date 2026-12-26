import { random } from '../../src/lib/engines/random.ts';
import type { Tables, Value } from '../../src/lib/engines/kql/types.ts';

/**
 * Sign-ins at Lanternfish on Wednesday 20 January 2027, up to noon (UTC).
 * Hidden in a normal morning: one outside address tried a single common
 * password against 38 accounts, and it worked once. The Python lesson and the
 * SIEM lesson use the same data, so the same attack is found with two tools.
 */
type Event = { time: Date; user: string; address: string; country: string; device: string; app: string; result: 'success' | 'failure' };

// The last number of each address matches the computers used in the other lessons.
const named: Record<string, number> = { 'p.raman': 11, 't.zielinski': 12, 'a.okafor': 14, 'd.reyes': 16, 'f.karim': 27, 'i.solberg': 17, 'n.haddad': 19, 'l.moreau': 18 };
const others = ['b.anders', 'c.duarte', 'e.novak', 'g.lind', 'h.osei', 'j.tanaka', 'k.meyer', 'm.silva', 'o.petrov', 'q.nguyen', 'r.costa', 's.ito', 'u.larsen', 'v.rossi', 'w.brandt', 'x.li', 'y.demir', 'z.hassan', 'a.berg', 'b.cruz', 'c.fischer', 'd.kone', 'e.walsh', 'f.moore', 'g.santos', 'h.wolf', 'i.popa', 'j.kim', 'k.ahmed', 'm.olsen'];
export const attacker = '192.0.2.150';
export const victim = 'l.moreau';
const day = (h: number, m = 0, s = 0) => new Date(Date.UTC(2027, 0, 20, h, m, s));

export function signins(): Event[] {
  const r = random(20270120);
  const users = [...Object.keys(named), ...others];
  const out: Event[] = [];
  const add = (time: Date, user: string, address: string, country: string, device: string, app: string, result: Event['result']) => void out.push({ time, user, address, country, device, app, result });

  users.forEach((user, i) => {
    const last = named[user] ?? 32 + i;
    const [address, device] = [`10.20.10.${last}`, `LF-WS-${String(last).padStart(3, '0')}`];
    const arrive = day(7, 20 + r.int(0, 95), r.int(0, 59));
    if (r.next() < 0.22) add(new Date(arrive.getTime() - r.int(9, 40) * 1000), user, address, 'BD', device, 'Windows', 'failure');
    add(arrive, user, address, 'BD', device, 'Windows', 'success');
    for (let k = r.int(2, 6); k > 0; k--) add(day(r.int(8, 11), r.int(0, 59), r.int(0, 59)), user, address, 'BD', device, r.pick(['Mail', 'Mail', 'Portal', 'Files']), 'success');
  });
  // Farhan forgot a new password. Many failures, and completely harmless.
  for (let k = 0; k < 9; k++) add(day(9, 2, 5 + k * 14), 'f.karim', '10.20.10.27', 'BD', 'LF-WS-027', 'VPN', 'failure');
  add(day(9, 6, 30), 'f.karim', '10.20.10.27', 'BD', 'LF-WS-027', 'VPN', 'success');
  // Two people travelling.
  add(day(6, 12, 9), 'i.solberg', '203.0.113.77', 'SG', 'LF-WS-017', 'VPN', 'success');
  add(day(10, 41, 51), 'i.solberg', '203.0.113.77', 'SG', 'LF-WS-017', 'Mail', 'success');
  add(day(5, 55, 2), 'm.silva', '198.51.100.201', 'PT', 'LF-WS-047', 'Mail', 'success');
  // The attack: one password, every account, about once a minute.
  r.shuffle(users).forEach((user, i) => add(day(3, 10 + i, r.int(0, 50)), user, attacker, 'NL', 'unknown', 'VPN', user === victim ? 'success' : 'failure'));
  add(day(3, 58, 12), victim, attacker, 'NL', 'unknown', 'Mail', 'success');
  add(day(4, 6, 40), victim, attacker, 'NL', 'unknown', 'Files', 'success');
  add(day(4, 31, 3), victim, attacker, 'NL', 'unknown', 'Files', 'success');
  return out.sort((a, b) => a.time.getTime() - b.time.getTime());
}

export const signinTables = (): Tables => ({
  now: day(12).getTime(),
  tables: {
    SigninEvents: {
      about: 'Every sign-in at Lanternfish on 20 January 2027. Times are in UTC.',
      columns: [
        { name: 'Time', type: 'datetime', about: 'When it happened' }, { name: 'User', type: 'string', about: 'The account' }, { name: 'Address', type: 'string', about: 'Where it came from' },
        { name: 'Country', type: 'string', about: 'Estimated from the address' }, { name: 'Device', type: 'string', about: '“unknown” if never seen before' }, { name: 'App', type: 'string', about: 'Windows, Mail, VPN, Portal, or Files' }, { name: 'Result', type: 'string', about: '“success” or “failure”' },
      ],
      rows: signins().map((e): Value[] => [e.time, e.user, e.address, e.country, e.device, e.app, e.result]),
    },
  },
});

/** The same events as a text log: time, user, address, result. */
export const signinLog = (): string => signins().map((e) => `${e.time.toISOString().slice(0, 19)}Z ${e.user} ${e.address} ${e.result === 'success' ? 'OK' : 'FAIL'}`).join('\n') + '\n';
