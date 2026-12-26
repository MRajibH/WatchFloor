import type { EncoderStep } from '../../../content/labs/types.ts';

const enc = new TextEncoder();
const strict = new TextDecoder('utf-8', { fatal: true });
const fromBytes = (bytes: number[]) => strict.decode(new Uint8Array(bytes));
const rot13 = (s: string) => s.replace(/[a-z]/gi, (c) => String.fromCharCode((c <= 'Z' ? 90 : 122) >= c.charCodeAt(0) + 13 ? c.charCodeAt(0) + 13 : c.charCodeAt(0) - 13));

export const encoders: Record<EncoderStep, (text: string) => string> = {
  binary: (t) => [...enc.encode(t)].map((b) => b.toString(2).padStart(8, '0')).join(' '),
  hex: (t) => [...enc.encode(t)].map((b) => b.toString(16).padStart(2, '0')).join(' '),
  base64: (t) => btoa(String.fromCharCode(...enc.encode(t))),
  url: (t) => encodeURIComponent(t).replace(/[!'()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`),
  rot13,
};

export class DecodeError extends Error {}

export const decoders: Record<EncoderStep, (text: string) => string> = {
  binary: (t) => {
    const bits = t.replace(/\s+/g, '');
    if (!bits || /[^01]/.test(bits)) throw new DecodeError('Binary can only contain 0 and 1.');
    if (bits.length % 8) throw new DecodeError(`Binary text comes in groups of 8. This has ${bits.length} digits.`);
    return readable(bits.match(/.{8}/g)!.map((b) => parseInt(b, 2)));
  },
  hex: (t) => {
    const digits = t.replace(/0x/gi, '').replace(/[\s:]+/g, '');
    if (!digits || /[^0-9a-f]/i.test(digits)) throw new DecodeError('Hex can only contain 0 to 9 and a to f.');
    if (digits.length % 2) throw new DecodeError('Hex digits come in pairs. One is missing.');
    return readable(digits.match(/../g)!.map((b) => parseInt(b, 16)));
  },
  base64: (t) => {
    const clean = t.replace(/\s+/g, '');
    if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean) || clean.length % 4) throw new DecodeError('This is not complete Base64. Its length should divide by 4.');
    return readable([...atob(clean)].map((c) => c.charCodeAt(0)));
  },
  url: (t) => {
    try {
      return decodeURIComponent(t.replace(/\+/g, ' '));
    } catch {
      throw new DecodeError('A % sign must be followed by two hex digits.');
    }
  },
  rot13,
};

function readable(bytes: number[]): string {
  try {
    return fromBytes(bytes);
  } catch {
    throw new DecodeError('That decodes to bytes, but the bytes are not text. Try a different step.');
  }
}

export const stepNames: Record<EncoderStep, string> = { binary: 'Binary', hex: 'Hex', base64: 'Base64', url: 'URL encoding', rot13: 'ROT13' };
