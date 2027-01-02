import { contains as inNetwork } from './subnet.ts';

type Value = string | number;
export type Layer = { name: string; fields: [string, string][] };
export type Packet = {
  no: number; time: number; src: string; dst: string; proto: string; len: number; info: string;
  layers: Layer[];
  /** What the display filter can ask about. */
  f: Record<string, Value | Value[]>;
};

export class FilterError extends Error {}
type Test = (p: Packet) => boolean;

const tokenPattern = /\s*(?:("(?:[^"\\]|\\.)*")|(==|!=|>=|<=|&&|\|\||[()!<>])|([A-Za-z0-9_.:/-]+))/y;

function tokens(text: string): string[] {
  const out: string[] = [];
  tokenPattern.lastIndex = 0;
  while (tokenPattern.lastIndex < text.trimEnd().length) {
    const at = tokenPattern.lastIndex;
    const m = tokenPattern.exec(text);
    if (!m) throw new FilterError(`I cannot read the filter from here: ${text.slice(at).trim().slice(0, 20)}`);
    out.push(m[1] ?? m[2] ?? m[3]!);
  }
  return out;
}

export const knownFields = ['ip.addr', 'ip.src', 'ip.dst', 'ip.ttl', 'eth.src', 'eth.dst', 'tcp.port', 'tcp.srcport', 'tcp.dstport', 'tcp.flags.syn', 'tcp.flags.ack', 'tcp.flags.reset', 'tcp.flags.fin', 'udp.port', 'dns.qry.name', 'dns.flags.response', 'http.request.method', 'http.host', 'http.request.uri', 'http.response.code', 'tls.handshake.extensions_server_name', 'tls.handshake.type', 'arp.opcode', 'arp.src.proto_ipv4', 'arp.src.hw_mac', 'frame.len', 'frame.number'];
const protocols = ['eth', 'arp', 'ip', 'icmp', 'tcp', 'udp', 'dns', 'dhcp', 'http', 'tls'];

/** A small, honest part of Wireshark's display filter language. */
export function compileFilter(text: string): Test {
  if (!text.trim()) return () => true;
  const list = tokens(text);
  let at = 0;
  const peek = () => list[at]?.toLowerCase();
  const or = (): Test => {
    let left = and();
    while (peek() === '||' || peek() === 'or') { at++; const a = left, b = and(); left = (p) => a(p) || b(p); }
    return left;
  };
  const and = (): Test => {
    let left = not();
    while (peek() === '&&' || peek() === 'and') { at++; const a = left, b = not(); left = (p) => a(p) && b(p); }
    return left;
  };
  const not = (): Test => {
    if (peek() === '!' || peek() === 'not') { at++; const inner = not(); return (p) => !inner(p); }
    if (peek() === '(') {
      at++;
      const inner = or();
      if (list[at++] !== ')') throw new FilterError('A bracket is not closed.');
      return inner;
    }
    return compare();
  };
  const compare = (): Test => {
    const field = list[at++]?.toLowerCase();
    if (!field) throw new FilterError('The filter stops too early. Something should follow the last word.');
    const op = peek();
    if (!op || !['==', '!=', '>', '<', '>=', '<=', 'eq', 'ne', 'contains'].includes(op)) {
      if (protocols.includes(field)) return (p) => p.layers.some((l) => l.name.toLowerCase() === field);
      if (knownFields.includes(field)) return (p) => field in p.f;
      if (op === '=') throw new FilterError('Use == to compare.');
      throw new FilterError(`I do not know "${field}". Check the spelling.`);
    }
    if (!knownFields.includes(field)) throw new FilterError(`I do not know the field "${field}". Check the spelling.`);
    at++;
    const raw = list[at++];
    if (raw === undefined) throw new FilterError(`Add a value after ${op}.`);
    const value = raw.startsWith('"') ? raw.slice(1, -1).replace(/\\(.)/g, '$1') : raw;
    const equal = (v: Value) => (value.includes('/') && typeof v === 'string' && inNetwork(value, v)) || String(v).toLowerCase() === value.toLowerCase();
    return (p) => {
      const have = p.f[field];
      if (have === undefined) return false;
      const all = Array.isArray(have) ? have : [have];
      switch (op) {
        case '==': case 'eq': return all.some(equal);
        case '!=': case 'ne': return !all.some(equal);
        case 'contains': return all.some((v) => String(v).toLowerCase().includes(value.toLowerCase()));
        case '>': return all.some((v) => Number(v) > Number(value));
        case '<': return all.some((v) => Number(v) < Number(value));
        case '>=': return all.some((v) => Number(v) >= Number(value));
        default: return all.some((v) => Number(v) <= Number(value));
      }
    };
  };
  const test = or();
  if (at < list.length) throw new FilterError(`I did not expect "${list[at]}" here. Join two tests with && or ||.`);
  return test;
}
