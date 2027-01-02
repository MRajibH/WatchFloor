import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { certs } from '@content/datasets/certs.ts';
import { tlsWorld } from '@content/datasets/tls-world.ts';
import { file } from '@/lib/engines/shell/fs.ts';
import { runLine } from '@/lib/engines/shell/run.ts';

/** The practice openssl beside the real one, on the same certificates and at the same moment. */
const files = {
  ...Object.fromEntries(Object.entries(certs).map(([k, c]) => [`${k}.pem`, c.pem])),
  'between.pem': certs.caE2.pem + certs.caE5.pem, 'roots.pem': certs.rootA.pem, 'note.txt': 'no certificate here\n',
};
const world = tlsWorld('Thu Mar 4 09:30:12 2027', Object.fromEntries(Object.entries(files).map(([n, t]) => [n, file(t, { owner: 'trainee', group: 'staff' })])), 'old');
const at = String(Date.parse('2027-03-04T09:30:12Z') / 1000);
const mine = (line: string) => { const r = runLine(line, world); return { out: r.out.split('\n').sort(), code: r.code }; };
const version = spawnSync('openssl', ['version'], { encoding: 'utf8' }).stdout ?? '';

describe.skipIf(!version.startsWith('OpenSSL 3'))('the practice openssl', () => {
  const dir = mkdtempSync(join(tmpdir(), 'wf-tls-'));
  for (const [n, t] of Object.entries(files)) writeFileSync(join(dir, n), t);
  const real = (args: string) => {
    const r = spawnSync('openssl', args.split(' '), { cwd: dir, encoding: 'utf8' });
    // Until version 3.1, names were written with spaces around the equals sign.
    return { out: `${r.stdout}${r.stderr}`.trimEnd().split('\n').map((l) => (/^(subject=|issuer=|\s*(Subject|Issuer): |[A-Z]{1,2} = )/.test(l) ? l.replaceAll(' = ', '=') : l)).sort(), code: r.status };
  };
  it.each([...Object.keys(certs).map((k) => `x509 -in ${k}.pem -noout -subject -issuer -dates -serial -ext subjectAltName -fingerprint -sha256`), 'x509 -in portal.pem -noout -text', 'x509 -in labels.pem', 'x509 -in between.pem -noout -subject', 'x509 -in portal.pem -noout -checkhost www.lanternfish.example', 'x509 -in login.pem -noout -checkhost portal.lanternfish.example', 'dgst -sha256 note.txt'])('says the same as the real one: openssl %s', (args) => {
    expect(mine(`openssl ${args}`)).toEqual(real(args));
  });
  it.each(['-CAfile roots.pem -untrusted between.pem portal.pem', '-CAfile roots.pem portal.pem', '-CAfile roots.pem -untrusted between.pem tracking.pem', '-CAfile roots.pem -untrusted between.pem invoices.pem login.pem labels.pem trackingNew.pem', '-CAfile lfRoot.pem labels.pem', '-CAfile roots.pem -untrusted between.pem -verify_hostname portal.lanternfish.example login.pem', '-CAfile roots.pem -untrusted between.pem -verify_hostname tracking.lanternfish.example trackingNew.pem', '-CAfile roots.pem -untrusted between.pem portalNew.pem'])('finds the same problem as the real one: openssl verify %s', (args) => {
    // The real one gets the time of the practice computer.
    const r = real(`verify -attime ${at} ${args}`);
    // The new certificates begin later than this morning, and both tools must say so.
    expect(mine(`openssl verify ${args}`)).toEqual(r);
  });
  it('agrees on the days that are left', () => {
    expect(mine('openssl x509 -in portal.pem -noout -checkend 864000')).toEqual({ out: ['Certificate will not expire'], code: 0 });
    expect(mine('openssl x509 -in portal.pem -noout -checkend 8640000')).toEqual({ out: ['Certificate will expire'], code: 1 });
  });
  it('was made with certificates that the real one accepts', () => { expect(execFileSync('openssl', ['x509', '-in', 'portal.pem', '-noout', '-issuer'], { cwd: dir, encoding: 'utf8' })).toMatch(/Harbour Trust TLS CA E2/); });
});

describe('the practice s_client', () => {
  const see = (line: string) => runLine(line, world).out;
  it('shows the chain, the key exchange, and the trouble of each server', () => {
    expect(see('openssl s_client -connect portal.lanternfish.example:443 </dev/null')).toMatch(/1 s:C=NL, O=Harbour Trust, CN=Harbour Trust TLS CA E2\n.*\n {3}a:PKEY: EC, \(prime256v1\)[\s\S]*Negotiated TLS1\.3 group: X25519MLKEM768[\s\S]*Verify return code: 0 \(ok\)/);
    expect(see('openssl s_client -brief -connect tracking.lanternfish.example:443 </dev/null')).toMatch(/Verification error: certificate has expired\nPeer Temp Key: X25519, 253 bits/);
    expect(see('openssl s_client -brief -connect labels.lanternfish.example:443 </dev/null')).toMatch(/TLSv1\.2[\s\S]*unable to verify the first certificate/);
    expect(see('openssl s_client -tls1_3 -connect labels.lanternfish.example:443 </dev/null')).toMatch(/alert protocol version/);
  });
  it('can be joined with x509, as at work', () => { expect(see('openssl s_client -connect tracking.lanternfish.example:443 </dev/null 2>/dev/null | openssl x509 -noout -enddate')).toBe('notAfter=Mar  3 23:59:59 2027 GMT'); });
  it('explains what it does not know', () => {
    expect(see('openssl')).toMatch(/this practice shell knows/); expect(see('openssl genrsa 2048')).toMatch(/Invalid command/); expect(see('openssl x509 -in note.txt')).toMatch(/Could not find certificate/);
    expect(see('openssl x509 portal.pem')).toMatch(/Put -in before/); expect(see('openssl s_client -connect nobody.example:443')).toMatch(/not known/); expect(see('openssl s_client -connect mail')).toMatch(/say where/);
    expect(see('openssl constructor')).toMatch(/Invalid command/); expect(see('openssl rand -hex 16')).toMatch(/^[0-9a-f]{32}$/);
  });
});
