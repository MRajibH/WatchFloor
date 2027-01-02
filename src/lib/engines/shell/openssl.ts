import { sha256 } from '../sha256.ts';
import { bad, clockDate, ok, read } from './common.ts';
import type { Cmd, Result, TlsServer, World } from './types.ts';

/** The parts of OpenSSL 3.5 that an audit needs: read a certificate, check its chain, and look at a live connection. */
type Info = { pem: string; text: string; print: string; subject: string; issuer: string; from: string; to: string; names: string[]; curve?: string; bits: number; sig: string; serial: string; kind: string };

const pemPattern = /-----BEGIN CERTIFICATE-----[\s\S]+?-----END CERTIFICATE-----/g;
const first = (text: string, p: RegExp) => p.exec(text)?.[1]?.trim() ?? '';
const clean = (pem: string) => pem.replace(/\s+/g, '');

function known(w: World, pem: string): Info | null {
  const c = w.tls?.certs.find((x) => clean(x.pem) === clean(pem));
  if (!c) return null;
  const curve = first(c.text, /ASN1 OID: (.+)/);
  return {
    ...c, subject: first(c.text, /Subject: (.+)/), issuer: first(c.text, /Issuer: (.+)/), from: first(c.text, /Not Before: (.+)/), to: first(c.text, /Not After : (.+)/),
    names: [...c.text.matchAll(/DNS:([^\s,]+)/g)].map((m) => m[1]!), ...(curve ? { curve } : {}), bits: Number(first(c.text, /Public-Key: \((\d+) bit\)/)),
    sig: first(c.text, /Signature Algorithm: (.+)/), serial: first(c.text, /Serial Number:\s+([0-9a-f:]+)/).replace(/:/g, '').toUpperCase(), kind: curve ? 'EC' : 'RSA',
  };
}
const all = (w: World, text: string): Info[] => (text.match(pemPattern) ?? []).map((p) => known(w, p)).filter((c): c is Info => c !== null);
const when = (text: string) => new Date(text.replace(' GMT', ' UTC'));
const fits = (c: Info, host: string) => c.names.some((n) => n.toLowerCase() === host.toLowerCase() || (n.startsWith('*.') && host.toLowerCase().split('.').slice(1).join('.') === n.slice(2).toLowerCase()));

/** Words such as -noout stand alone, and words such as -in take the next one with them. */
const valued = ['-in', '-CAfile', '-untrusted', '-connect', '-servername', '-checkend', '-checkhost', '-verify_hostname', '-ext', '-nameopt'];
function parse(args: string[]) {
  const on = new Map<string, string>();
  const rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (!a.startsWith('-')) rest.push(a);
    else if (valued.includes(a)) on.set(a, args[++i] ?? '');
    else on.set(a, '');
  }
  return { on, rest };
}
const odd = (tool: string, on: Map<string, string>, allowed: string[]): Result | null => {
  const x = [...on.keys()].find((k) => !allowed.includes(k));
  return x ? bad(`${tool}: Unknown option or cipher: ${x.slice(1)}\nThis practice shell knows: ${allowed.join(' ')}`) : null;
};

const reasons: Record<number, string> = { 0: 'ok', 9: 'certificate is not yet valid', 10: 'certificate has expired', 18: 'self-signed certificate', 19: 'self-signed certificate in certificate chain', 20: 'unable to get local issuer certificate', 21: 'unable to verify the first certificate', 62: 'hostname mismatch' };

/** Follows the issuers from the leaf to a root that this computer trusts. The result names the first problem, as OpenSSL numbers them. */
export function checkChain(w: World, leaf: Info, between: Info[], roots: Info[], host?: string): { code: number; depth: number; path: Info[] } {
  const path = [leaf];
  while (path.length < 10) {
    const top = path.at(-1)!;
    if (roots.some((r) => r.print === top.print)) break;
    const up = roots.find((r) => r.subject === top.issuer) ?? between.find((c) => c.subject === top.issuer && c.print !== top.print);
    if (!up) return { code: top.subject === top.issuer ? (path.length === 1 ? 18 : 19) : 20, depth: path.length - 1, path };
    path.push(up);
  }
  if (host && !fits(leaf, host)) return { code: 62, depth: 0, path };
  const now = clockDate(w);
  for (let d = path.length - 1; d >= 0; d--) {
    if (now < when(path[d]!.from)) return { code: 9, depth: d, path };
    if (now > when(path[d]!.to)) return { code: 10, depth: d, path };
  }
  return { code: 0, depth: 0, path };
}
/** The roots that came with the computer, and those from -CAfile. */
function rootsOf(w: World, file: string | undefined): Info[] | Result {
  const store = (w.tls?.trusted ?? []).map((p) => known(w, p)).filter((c): c is Info => c !== null);
  if (file === undefined) return store;
  const { texts, errors } = read('openssl', w, [file], null);
  return errors.length ? bad(`Error loading file ${file}`) : all(w, texts[0]![1]);
}

function x509(args: string[], w: World, stdin: string | null): Result {
  const { on, rest } = parse(args);
  const wrong = odd('x509', on, ['-in', '-noout', '-text', '-subject', '-issuer', '-dates', '-startdate', '-enddate', '-serial', '-fingerprint', '-sha256', '-ext', '-checkend', '-checkhost', '-nameopt']);
  if (wrong) return wrong;
  if (rest.length) return bad(`x509: Extra (unknown) options: "${rest[0]}"${/\.(pem|crt)$/.test(rest[0]!) ? '\nPut -in before the name of the file.' : ''}`);
  const path = on.get('-in');
  const { texts, errors } = read('openssl', w, path ? [path] : [], stdin);
  if (errors.length) return bad(path ? `Could not open file or uri for loading certificate from ${path}\nUnable to load certificate` : 'x509: name a file with -in, or send a certificate in with a | sign');
  const c = all(w, texts[0]![1])[0];
  if (!c) return bad(`Could not find certificate from ${path ?? '<stdin>'}\nUnable to load certificate`);
  const out: string[] = [];
  let code = 0;
  for (const [k, v] of on) {
    if (k === '-text') out.push(c.text.trimEnd());
    if (k === '-subject') out.push(`subject=${c.subject}`);
    if (k === '-issuer') out.push(`issuer=${c.issuer}`);
    if (k === '-dates' || k === '-startdate') out.push(`notBefore=${c.from}`);
    if (k === '-dates' || k === '-enddate') out.push(`notAfter=${c.to}`);
    if (k === '-serial') out.push(`serial=${c.serial}`);
    if (k === '-fingerprint') out.push(on.has('-sha256') ? `sha256 Fingerprint=${c.print}` : 'Add -sha256 to see the fingerprint that is used today.');
    if (k === '-ext') out.push(v === 'subjectAltName' ? (c.names.length ? `X509v3 Subject Alternative Name: \n    ${c.names.map((n) => `DNS:${n}`).join(', ')}` : 'No extensions in certificate') : `This practice shell knows -ext subjectAltName.`);
    if (k === '-checkhost') out.push(`Hostname ${v} does ${fits(c, v) ? '' : 'NOT '}match certificate`);
    if (k === '-checkend') { const ends = when(c.to).getTime() < clockDate(w).getTime() + Number(v) * 1000; out.push(`Certificate will ${ends ? '' : 'not '}expire`); code = ends ? 1 : 0; }
  }
  if (!on.has('-noout')) out.push(c.pem.trimEnd());
  return { out: out.join('\n'), code };
}

function verify(args: string[], w: World): Result {
  const { on, rest } = parse(args);
  const wrong = odd('verify', on, ['-CAfile', '-untrusted', '-verify_hostname']);
  if (wrong) return wrong;
  if (!rest.length) return bad('verify: name the certificate that you want to check');
  const roots = rootsOf(w, on.get('-CAfile'));
  if (!Array.isArray(roots)) return roots;
  let between: Info[] = [];
  if (on.has('-untrusted')) {
    const { texts, errors } = read('openssl', w, [on.get('-untrusted')!], null);
    if (errors.length) return bad(`Error loading file ${on.get('-untrusted')}`);
    between = all(w, texts[0]![1]);
  }
  const out: string[] = [];
  const err: string[] = [];
  for (const path of rest) {
    const { texts, errors } = read('openssl', w, [path], null);
    const leaf = errors.length ? undefined : all(w, texts[0]![1])[0];
    if (!leaf) { err.push(`Could not ${errors.length ? 'open file or uri for loading' : 'find'} certificate file from ${path}`, 'Unable to load certificate file'); continue; }
    const r = checkChain(w, leaf, between, roots, on.get('-verify_hostname'));
    if (r.code) err.push(r.path[r.depth]!.subject, `error ${r.code} at ${r.depth} depth lookup: ${reasons[r.code]}`, `error ${path}: verification failed`);
    else out.push(`${path}: OK`);
  }
  return { out: out.join('\n'), ...(err.length ? { err: err.join('\n') } : {}), code: err.length ? 2 : 0 };
}

const handshakes = { X25519MLKEM768: [1088, 1220], other: [0, 0] } as const;
function connect(args: string[], w: World): Result {
  const { on } = parse(args);
  const wrong = odd('s_client', on, ['-connect', '-servername', '-CAfile', '-brief', '-showcerts', '-tls1_2', '-tls1_3', '-verify_hostname']);
  if (wrong) return wrong;
  const target = on.get('-connect') ?? '';
  const [host = '', port] = target.split(':');
  if (!port) return bad('s_client: say where to connect, for example -connect portal.lanternfish.example:443');
  const s: TlsServer | undefined = w.tls?.servers[target.toLowerCase()];
  const ip = w.hosts[host.toLowerCase()]?.ip;
  if (!s && !ip) return bad(`BIO_lookup_ex: system lib: Name or service not known\nconnect:errno=2`);
  if (!s) return bad(`Connecting to ${ip}\nBIO_connect: connect error: Connection refused\nconnect:errno=111`);
  const roots = rootsOf(w, on.get('-CAfile'));
  if (!Array.isArray(roots)) return roots;
  const begin = `Connecting to ${s.ip}`;
  const want = on.has('-tls1_2') ? 'TLSv1.2' : on.has('-tls1_3') ? 'TLSv1.3' : s.versions.includes('TLSv1.3') ? 'TLSv1.3' : 'TLSv1.2';
  if (!s.versions.includes(want)) return { out: `${on.has('-brief') ? '' : 'CONNECTED(00000003)\n---\nno peer certificate available\n---\nNew, (NONE), Cipher is (NONE)\n---'}`, err: `${begin}\nerror:0A00042E:SSL routines:ssl3_read_bytes:tlsv1 alert protocol version:SSL alert number 70`, code: 1 };
  const chain = s.chain.map((p) => known(w, p)).filter((c): c is Info => c !== null);
  const leaf = chain[0]!;
  const r = checkChain(w, leaf, chain.slice(1), roots, on.get('-verify_hostname'));
  const code = r.code === 20 && r.depth === 0 ? 21 : r.code;
  const v13 = want === 'TLSv1.3';
  const cipher = v13 ? 'TLS_AES_256_GCM_SHA384' : s.cipher12;
  const group = v13 ? s.group : s.group12;
  const line = v13 && group === 'X25519MLKEM768' ? `Negotiated TLS1.3 group: ${group}` : `Peer Temp Key: ${group === 'X25519' ? 'X25519, 253 bits' : `ECDH, ${group}, 256 bits`}`;
  const sigType = leaf.kind === 'RSA' ? 'rsa_pss_rsae_sha256' : leaf.bits === 384 ? 'ecdsa_secp384r1_sha384' : 'ecdsa_secp256r1_sha256';
  const digest = sigType.endsWith('384') ? 'SHA384' : 'SHA256';
  const checked = code ? `Verification error: ${reasons[code]}` : 'Verification: OK';
  const trouble = (c: Info, n: number) => (code && n === r.depth ? [`verify error:num=${r.code}:${reasons[r.code]}`, ...(r.code === 21 || r.code === 20 ? ['verify return:1', `depth=0 ${c.subject}`, 'verify error:num=21:unable to verify the first certificate'] : [])] : []);
  if (on.has('-brief')) return { out: '', err: [begin, ...(code ? [`depth=${r.depth} ${r.path[r.depth]!.subject}`, `verify error:num=${r.code}:${reasons[r.code]}`] : []), 'CONNECTION ESTABLISHED', `Protocol version: ${want}`, `Ciphersuite: ${cipher}`, `Peer certificate: ${leaf.subject}`, `Hash used: ${digest}`, `Signature type: ${sigType}`, checked, line, 'DONE'].join('\n'), code: 0 };
  const depths = [...r.path].map((c, n) => [`depth=${n} ${c.subject}`, ...trouble(c, n), 'verify return:1']).reverse().flat();
  const [more, sent] = group === 'X25519MLKEM768' ? handshakes.X25519MLKEM768 : handshakes.other;
  return {
    err: [begin, 'CONNECTED(00000003)', ...depths].join('\n'),
    out: [
      '---', 'Certificate chain',
      ...chain.flatMap((c, n) => [`${String(n).padStart(2)} s:${c.subject}`, `   i:${c.issuer}`, `   a:PKEY: ${c.kind}, ${c.curve ? `(${c.curve})` : `${c.bits} (bit)`}; sigalg: ${c.sig === 'sha256WithRSAEncryption' ? 'RSA-SHA256' : c.sig}`, `   v:NotBefore: ${c.from}; NotAfter: ${c.to}`, ...(on.has('-showcerts') ? [c.pem.trimEnd()] : [])]),
      '---', 'Server certificate', ...(on.has('-showcerts') ? [] : [leaf.pem.trimEnd()]), `subject=${leaf.subject}`, `issuer=${leaf.issuer}`,
      '---', 'No client certificate CA names sent', `Peer signing digest: ${digest}`, `Peer signature type: ${sigType}`, line,
      '---', `SSL handshake has read ${chain.reduce((n, c) => n + Math.round(c.pem.length * 0.72), 420) + more} bytes and written ${408 + sent} bytes`, checked,
      '---', `New, ${want}, Cipher is ${cipher}`, `Protocol: ${want}`, `Server public key is ${leaf.bits} bit`, v13 ? 'This TLS version forbids renegotiation.' : 'Secure Renegotiation IS supported', 'Compression: NONE', 'Expansion: NONE', 'No ALPN negotiated',
      ...(v13 ? ['Early data was not sent', `Verify return code: ${code} (${reasons[code]})`] : ['SSL-Session:', `    Protocol  : ${want}`, `    Cipher    : ${cipher}`, `    Verify return code: ${code} (${reasons[code]})`, '    Extended master secret: yes']),
      '---', 'DONE',
    ].join('\n'),
    code: 0,
  };
}

const tools: Record<string, (args: string[], w: World, stdin: string | null) => Result> = {
  version: () => ok('OpenSSL 3.5.5 27 Jan 2026 (Library: OpenSSL 3.5.5 27 Jan 2026)'),
  x509, verify, s_client: connect,
  dgst: (args, w, stdin) => {
    const { on, rest } = parse(args);
    const wrong = odd('dgst', on, ['-sha256']);
    if (wrong) return wrong;
    const { texts, errors } = read('openssl', w, rest, stdin);
    return errors.length ? bad(errors.join('\n')) : ok(texts.map(([p, t]) => `SHA2-256(${p || 'stdin'})= ${sha256(t)}`).join('\n'));
  },
  rand: (args) => {
    const n = Number(args.at(-1));
    if (!args.includes('-hex') || !Number.isInteger(n) || n < 1 || n > 512) return bad('rand: in this practice shell, type openssl rand -hex 32');
    return ok([...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join(''));
  },
};

export const opensslCommand: Record<string, Cmd> = {
  openssl: {
    group: 'network', help: 'Look at certificates and connections: openssl x509, verify, s_client, dgst, rand',
    run: ([tool, ...args], w, stdin) => (tool && Object.hasOwn(tools, tool) ? tools[tool]!(args, w, stdin) : bad(`${tool ? `Invalid command '${tool}'; ` : ''}this practice shell knows: openssl ${Object.keys(tools).join(', openssl ')}`)),
  },
};
