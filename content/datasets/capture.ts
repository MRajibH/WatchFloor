import type { Layer, Packet } from '../../src/lib/engines/packets.ts';

/** Builds believable packets, so that every field in a lab capture agrees with every other. */
export const mac: Record<string, string> = {
  '10.20.10.1': '02:42:0a:14:0a:01', '10.20.10.14': '02:42:0a:14:0a:0e', '10.20.10.27': '02:42:0a:14:0a:1b', '10.20.10.60': '02:42:0a:14:0a:3c', '10.20.10.66': '02:9e:31:c0:66:66',
  '10.20.30.1': '02:42:0a:14:1e:01', '10.20.30.3': '02:42:0a:14:1e:03', '10.20.30.9': '02:42:0a:14:1e:09',
};
const everyone = 'ff:ff:ff:ff:ff:ff';
const gatewayOf = (ip: string) => `${ip.split('.').slice(0, 3).join('.')}.1`;

type Tcp = { from: string; to: string; sp: number; dp: number; flags: string; seq?: number; ack?: number; data?: number; app?: { proto: string; info: string; layer: Layer; f?: Packet['f'] } };

export function capture() {
  const out: Packet[] = [];
  const push = (time: number, p: Omit<Packet, 'no' | 'time'>) => void out.push({ no: out.length + 1, time, ...p, layers: [{ name: 'Frame', fields: [['Number', String(out.length + 1)], ['Length', `${p.len} bytes`], ['Arrival', `${time.toFixed(4)} s after start`]] }, ...p.layers], f: { 'frame.number': out.length + 1, 'frame.len': p.len, ...p.f } });
  /** The hardware addresses seen where the capture was made: next hop on one side, local device on the other. */
  const eth = (from: string, to: string): [Layer, Packet['f']] => {
    const here = [from, to].find((ip) => ip in mac) ?? from;
    const s = mac[from] ?? mac[gatewayOf(here)]!;
    const d = mac[to] ?? mac[gatewayOf(here)]!;
    return [{ name: 'Eth', fields: [['Destination', d], ['Source', s], ['Type', 'IPv4 (0x0800)']] }, { 'eth.src': s, 'eth.dst': d }];
  };
  const ip = (from: string, to: string, proto: string): [Layer[], Packet['f']] => {
    const [e, ef] = eth(from, to);
    const ttl = from in mac ? 64 : 54;
    return [[e, { name: 'IP', fields: [['Source', from], ['Destination', to], ['Time to live', String(ttl)], ['Protocol', proto]] }], { ...ef, 'ip.src': from, 'ip.dst': to, 'ip.addr': [from, to], 'ip.ttl': ttl }];
  };

  const api = {
    arp(time: number, op: 'who' | 'is', about: string, other: string, claim = mac[about]!) {
      const who = op === 'who';
      const src = who ? mac[other]! : claim;
      const dst = who ? everyone : mac[other]!;
      push(time, {
        src, dst, proto: 'ARP', len: 42, info: who ? `Who has ${about}? Tell ${other}` : `${about} is at ${claim}`,
        layers: [{ name: 'Eth', fields: [['Destination', dst === everyone ? `${dst} (everyone)` : dst], ['Source', src], ['Type', 'ARP (0x0806)']] }, { name: 'ARP', fields: [['Operation', who ? 'request (1)' : 'reply (2)'], ['Sender MAC', src], ['Sender IP', who ? other : about], ['Target IP', who ? about : other]] }],
        f: { 'eth.src': src, 'eth.dst': dst, 'arp.opcode': who ? 1 : 2, 'arp.src.hw_mac': src, 'arp.src.proto_ipv4': who ? other : about },
      });
    },
    dns(time: number, client: string, server: string, port: number, name: string, answer?: string) {
      const reply = answer !== undefined;
      const [from, to] = reply ? [server, client] : [client, server];
      const [l, f] = ip(from, to, 'UDP (17)');
      push(time, {
        src: from, dst: to, proto: 'DNS', len: reply ? 95 : 79, info: reply ? `Standard query response A ${name} A ${answer}` : `Standard query A ${name}`,
        layers: [...l, { name: 'UDP', fields: [['Source port', String(reply ? 53 : port)], ['Destination port', String(reply ? port : 53)]] }, { name: 'DNS', fields: [['Type', reply ? 'response' : 'query'], ['Name', name], ['Record', 'A'], ...(reply ? ([['Answer', answer], ['Time to live', '300']] as [string, string][]) : [])] }],
        f: { ...f, 'udp.port': [port, 53], 'dns.qry.name': name, 'dns.flags.response': reply ? 1 : 0 },
      });
    },
    tcp(time: number, { from, to, sp, dp, flags, seq = 0, ack = 0, data = 0, app }: Tcp) {
      const [l, f] = ip(from, to, 'TCP (6)');
      const has = (x: string) => (flags.includes(x) ? 1 : 0);
      push(time, {
        src: from, dst: to, proto: app?.proto ?? 'TCP', len: 54 + data + (has('SYN') ? 12 : 0),
        info: app?.info ?? `${sp} → ${dp} [${flags}] Seq=${seq}${has('ACK') ? ` Ack=${ack}` : ''} Len=${data}`,
        layers: [...l, { name: 'TCP', fields: [['Source port', String(sp)], ['Destination port', String(dp)], ['Flags', flags], ['Sequence number', String(seq)], ...(has('ACK') ? ([['Acknowledgement', String(ack)]] as [string, string][]) : []), ['Data', `${data} bytes`]] }, ...(app ? [app.layer] : [])],
        f: { ...f, 'tcp.port': [sp, dp], 'tcp.srcport': sp, 'tcp.dstport': dp, 'tcp.flags.syn': has('SYN'), 'tcp.flags.ack': has('ACK'), 'tcp.flags.reset': has('RST'), 'tcp.flags.fin': has('FIN'), ...app?.f },
      });
    },
    /** The three packets that open a connection. */
    open(time: number, from: string, to: string, sp: number, dp: number, gap = 0.012) {
      api.tcp(time, { from, to, sp, dp, flags: 'SYN' });
      api.tcp(time + gap, { from: to, to: from, sp: dp, dp: sp, flags: 'SYN, ACK', ack: 1 });
      api.tcp(time + gap + 0.0003, { from, to, sp, dp, flags: 'ACK', seq: 1, ack: 1 });
    },
    close(time: number, from: string, to: string, sp: number, dp: number, seq: number, ack: number) {
      api.tcp(time, { from, to, sp, dp, flags: 'FIN, ACK', seq, ack });
      api.tcp(time + 0.011, { from: to, to: from, sp: dp, dp: sp, flags: 'FIN, ACK', seq: ack, ack: seq + 1 });
      api.tcp(time + 0.0113, { from, to, sp, dp, flags: 'ACK', seq: seq + 1, ack: ack + 1 });
    },
    packets: () => out,
  };
  return api;
}

export const httpRequest = (method: string, host: string, uri: string, extra: [string, string][] = []) => ({
  proto: 'HTTP', info: `${method} ${uri} HTTP/1.1`, layer: { name: 'HTTP', fields: [['Request', `${method} ${uri} HTTP/1.1`], ['Host', host], ...extra] as [string, string][] },
  f: { 'http.request.method': method, 'http.host': host, 'http.request.uri': uri },
});
export const httpReply = (code: number, text: string, extra: [string, string][] = []) => ({
  proto: 'HTTP', info: `HTTP/1.1 ${code} ${text}`, layer: { name: 'HTTP', fields: [['Status', `${code} ${text}`], ...extra] as [string, string][] }, f: { 'http.response.code': code },
});
export const tls = (info: string, fields: [string, string][], name?: string) => ({ proto: 'TLS', info, layer: { name: 'TLS', fields }, f: (name ? { 'tls.handshake.extensions_server_name': name } : {}) as Packet['f'] });
