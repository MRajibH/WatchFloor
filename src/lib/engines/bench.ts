/** Real cryptography, as the browser and Node offer it, behind a few small functions. Everything on the bench is done by these. */
const bytes = (text: string) => new TextEncoder().encode(text);
const text = (b: Uint8Array) => new TextDecoder('utf-8', { fatal: true }).decode(b);
export const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');
/** Reads hex, also with spaces in it. Anything else gives null. */
export function unhex(s: string): Uint8Array<ArrayBuffer> | null {
  const t = s.replace(/\s+/g, '').toLowerCase();
  return t.length % 2 || !/^[0-9a-f]*$/.test(t) ? null : Uint8Array.from({ length: t.length / 2 }, (_, i) => parseInt(t.slice(i * 2, i * 2 + 2), 16));
}
export const random = (n: number) => hex(crypto.getRandomValues(new Uint8Array(n)));
/** A browser hands out its cryptography only to pages that arrived over HTTPS, or from this computer. */
export const available = () => typeof crypto !== 'undefined' && Boolean(crypto.subtle);

// ---- One shared key ----

export type Box = { nonce: string; box: string; tag: string };
const aes = (key: string, name: string) => crypto.subtle.importKey('raw', unhex(key)!, name, false, ['encrypt', 'decrypt']);

/** AES-GCM: the locked text is as long as the message, and a tag of 16 bytes proves that nobody touched it. */
export async function seal(key: string, nonce: string, message: string): Promise<Box> {
  const out = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: unhex(nonce)! }, await aes(key, 'AES-GCM'), bytes(message)));
  return { nonce, box: hex(out.slice(0, -16)), tag: hex(out.slice(-16)) };
}
export type Opened = { ok: true; message: string } | { ok: false; why: 'key' | 'nonce' | 'box' | 'refused' };
export async function open(key: string, b: Box): Promise<Opened> {
  const [k, n, c, t] = [unhex(key), unhex(b.nonce), unhex(b.box), unhex(b.tag)];
  if (!k || ![16, 32].includes(k.length)) return { ok: false, why: 'key' };
  if (!n || n.length !== 12) return { ok: false, why: 'nonce' };
  if (!c || !t || t.length !== 16) return { ok: false, why: 'box' };
  try {
    return { ok: true, message: text(new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: n }, await aes(key, 'AES-GCM'), Uint8Array.from([...c, ...t])))) };
  } catch { return { ok: false, why: 'refused' }; }
}
/**
 * The old way, ECB: every block of 16 bytes is locked by itself. No browser offers it, for good reason.
 * One block of CBC with a start value of zeros is the same calculation.
 */
export async function ecb(key: string, message: string): Promise<string[]> {
  const k = await aes(key, 'AES-CBC');
  const plain = bytes(message);
  const pad = 16 - (plain.length % 16);
  const all = Uint8Array.from([...plain, ...Array<number>(pad).fill(pad)]);
  const out: string[] = [];
  for (let i = 0; i < all.length; i += 16) out.push(hex(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CBC', iv: new Uint8Array(16) }, k, all.slice(i, i + 16))).slice(0, 16)));
  return out;
}
/** The blocks that appear more than once. */
export const repeated = (blocks: string[]) => blocks.filter((b, i) => blocks.indexOf(b) !== i || blocks.lastIndexOf(b) !== i);

// ---- Two keys ----

export type Person = { lock: CryptoKeyPair; sign: CryptoKeyPair; print: string };
const small = { name: 'RSA-OAEP', hash: 'SHA-256' };
/** RSA for locking and elliptic curves for signing, because that is what browsers offer. */
export async function person(): Promise<Person> {
  const [lock, sign] = await Promise.all([
    crypto.subtle.generateKey({ ...small, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']),
    crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-384' }, true, ['sign', 'verify']),
  ]);
  return { lock, sign, print: await fingerprint(lock.publicKey) };
}
/** The first 10 bytes of the SHA-256 of a public key, in groups that can be read over the phone. */
export async function fingerprint(key: CryptoKey): Promise<string> {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', await crypto.subtle.exportKey('spki', key)));
  return hex(d.slice(0, 10)).toUpperCase().match(/.{4}/g)!.join(' ');
}
export const lockFor = async (key: CryptoKey, message: string) => hex(new Uint8Array(await crypto.subtle.encrypt(small, key, bytes(message))));
export async function unlockWith(key: CryptoKey, box: string): Promise<string | null> {
  try { return text(new Uint8Array(await crypto.subtle.decrypt(small, key, unhex(box)!))); } catch { return null; }
}
const ecdsa = { name: 'ECDSA', hash: 'SHA-384' };
export const signWith = async (key: CryptoKey, message: string) => hex(new Uint8Array(await crypto.subtle.sign(ecdsa, key, bytes(message))));
export const proves = async (key: CryptoKey, message: string, signature: string) => crypto.subtle.verify(ecdsa, key, unhex(signature)!, bytes(message));

// ---- The same nonce twice ----

/** AES in counter mode, which is the part of GCM that hides the text. */
export async function stream(key: string, nonce: string, message: string): Promise<string> {
  return hex(new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-CTR', counter: unhex(`${nonce}00000002`)!, length: 32 }, await aes(key, 'AES-CTR'), bytes(message))));
}
/**
 * Two texts hidden by the same stream: A xor a = B xor b. So whoever knows a piece of one knows the same piece of the other.
 * No key is needed for this, and that is the whole problem.
 */
export function otherSide(boxA: string, boxB: string, knownA: string): string {
  const [a, b] = [unhex(boxA)!, unhex(boxB)!];
  return Array.from({ length: Math.min(knownA.length, a.length, b.length) }, (_, i) => String.fromCharCode(a[i]! ^ b[i]! ^ knownA.charCodeAt(i))).join('');
}
/** Shows every character that cannot be printed as a dot in the middle. */
export const dotted = (s: string) => s.replace(/[^\x20-\x7e]/g, '·');
/** What the learner typed over the dots, put back onto what was really there. */
export const undot = (typed: string, before: string) => [...typed].map((c, i) => (c === '·' ? (before[i] ?? ' ') : c)).join('');
