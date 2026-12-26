import { describe, expect, it } from 'vitest';
import { DecodeError, decoders, encoders } from '@/lib/engines/encode.ts';
import { compare, runKql, sameResult, show } from '@/lib/engines/kql/run.ts';
import type { Tables } from '@/lib/engines/kql/types.ts';
import { type Packet, compileFilter } from '@/lib/engines/packets.ts';
import { contains, describe as net, isAnswer, makeQuestion, toBits } from '@/lib/engines/subnet.ts';

describe('subnet maths', () => {
  it.each([
    ['10.20.10.14/24', '10.20.10.0', '10.20.10.255', 254], ['192.168.1.130/26', '192.168.1.128', '192.168.1.191', 62],
    ['10.0.0.1/8', '10.0.0.0', '10.255.255.255', 16777214], ['203.0.113.9/30', '203.0.113.8', '203.0.113.11', 2],
    ['0.0.0.0/0', '0.0.0.0', '255.255.255.255', 4294967294], ['10.1.1.1/32', '10.1.1.1', '10.1.1.1', 1],
  ])('%s', (cidr, network, broadcast, usable) => expect(net(cidr)).toMatchObject({ network, broadcast, usable }));
  it('refuses nonsense', () => { for (const x of ['10.0.0/24', '10.0.0.256/24', '10.0.0.1/33', '10.0.0.1', '']) expect(net(x)).toBeNull(); });
  it('shows bits', () => expect(toBits('10.20.10.14')).toBe('00001010000101000000101000001110'));
  it.each(['mask', 'same', 'range', 'fit'] as const)('makes correct "%s" questions for 400 seeds', (kind) => {
    const answers = new Set<string>();
    for (let seed = 1; seed <= 400; seed++) {
      const q = makeQuestion(kind, seed);
      answers.add(q.answer);
      expect(isAnswer(q, ` ${q.answer} `)).toBe(true);
      expect(isAnswer(q, 'x')).toBe(false);
      if (q.options) expect(q.options).toContain(q.answer);
      if (kind === 'same') { const ips = q.ask.match(/10\.\d+\.\d+\.\d+/g)!; expect(contains(`${ips[0]}/${q.prefix}`, ips[1]!)).toBe(q.answer === 'Yes'); expect(ips[0]).not.toBe(ips[1]); }
      if (kind === 'fit') { const need = Number(/fits (\d+)/.exec(q.ask)![1]); expect(2 ** (32 - q.prefix) - 2).toBeGreaterThanOrEqual(need); expect(2 ** (31 - q.prefix) - 2).toBeLessThan(need); }
    }
    expect(answers.size).toBeGreaterThan(1);
  });
});

describe('encodings', () => {
  it.each(['Hello', 'Meet at 17:30 & bring 2 keys!', 'কলম é'])('round trips %s', (text) => { for (const k of ['binary', 'hex', 'base64', 'url', 'rot13'] as const) expect(decoders[k](encoders[k](text))).toBe(text); });
  it('matches known values', () => { expect(encoders.base64('Hi')).toBe('SGk='); expect(encoders.hex('Hi')).toBe('48 69'); expect(encoders.binary('A')).toBe('01000001'); expect(encoders.rot13('Hello')).toBe('Uryyb'); });
  it('explains bad input', () => { expect(() => decoders.binary('0101')).toThrow(DecodeError); expect(() => decoders.hex('xyz')).toThrow(DecodeError); expect(() => decoders.base64('abc')).toThrow(DecodeError); expect(() => decoders.hex('ff fe')).toThrow(/not text/); });
});

const pkt = (no: number, f: Packet['f'], ...layers: string[]): Packet => ({ no, time: no, src: '', dst: '', proto: '', len: 60, info: '', f, layers: layers.map((name) => ({ name, fields: [] })) });
describe('packet filter', () => {
  const list = [
    pkt(1, { 'ip.addr': ['10.20.10.14', '10.20.20.53'], 'udp.port': [50000, 53], 'dns.qry.name': 'lanternfish.example' }, 'Eth', 'IP', 'UDP', 'DNS'),
    pkt(2, { 'ip.addr': ['10.20.10.14', '203.0.113.10'], 'tcp.port': [50001, 443], 'tcp.flags.syn': 1, 'tcp.flags.ack': 0 }, 'Eth', 'IP', 'TCP'),
    pkt(3, { 'ip.addr': ['203.0.113.10', '10.20.10.14'], 'tcp.port': [443, 50001], 'tcp.flags.syn': 1, 'tcp.flags.ack': 1 }, 'Eth', 'IP', 'TCP'),
    pkt(4, { 'arp.opcode': 1 }, 'Eth', 'ARP'),
  ];
  it.each([
    ['', [1, 2, 3, 4]], ['dns', [1]], ['tcp.port == 443', [2, 3]], ['tcp.flags.syn == 1 && tcp.flags.ack == 0', [2]], ['!arp', [1, 2, 3]], ['dns || arp', [1, 4]],
    ['ip.addr == 10.20.20.0/24', [1]], ['not (tcp or arp)', [1]], ['dns.qry.name contains "FISH"', [1]], ['ip.addr != 10.20.20.53', [2, 3]], ['tcp.port > 50000', [2, 3]],
  ])('%s', (text, want) => expect(list.filter(compileFilter(text)).map((p) => p.no)).toEqual(want));
  it('explains mistakes', () => { for (const bad of ['tcp.prot == 1', 'tcp.port ==', '(dns', 'dns arp', 'dns &&']) expect(() => compileFilter(bad)).toThrow(); });
});

describe('KQL', () => {
  const at = (h: number, m = 0) => new Date(Date.UTC(2027, 0, 14, h, m));
  const data: Tables = {
    now: at(12).getTime(),
    tables: { S: { about: '', columns: [{ name: 'T', type: 'datetime' }, { name: 'User', type: 'string' }, { name: 'Result', type: 'string' }, { name: 'IP', type: 'string' }, { name: 'N', type: 'long' }],
      rows: [[at(8), 'amara', 'failure', '198.51.100.7', 1], [at(8, 5), 'amara', 'failure', '198.51.100.7', 2], [at(8, 20), 'amara', 'success', '198.51.100.7', 3], [at(9), 'farhan', 'success', '10.20.10.27', 4], [at(11, 30), 'farhan', 'failure', '10.20.10.27', 5], [at(11, 45), 'noor', 'success', '', 6]] } },
  };
  const q = (text: string) => runKql(text, data);
  const table = (text: string) => { const r = q(text); return r.rows.map((row) => row.map((v, i) => show(v, r.columns[i]!.type))); };
  it.each([
    ['S | count', [['6']]], ['S | where Result == "failure" | count', [['3']]], ["S | where User =~ 'AMARA' and N > 1 | project N", [['2'], ['3']]],
    ['S | where IP startswith "198." | summarize count() by User', [['amara', '3']]], ['S | summarize Fails = countif(Result == "failure"), Users = dcount(User)', [['3', '3']]],
    ['S | where T > ago(1h) | project User', [['farhan'], ['noor']]], ['S | where T between (datetime(2027-01-14 08:00) .. datetime(2027-01-14 08:05)) | count', [['2']]],
    ['S | summarize count() by bin(T, 1h) | sort by T asc | take 2', [['2027-01-14 08:00:00', '3'], ['2027-01-14 09:00:00', '1']]],
    ['S | top 2 by N | project N', [['6'], ['5']]], ['S | distinct User | sort by User asc', [['amara'], ['farhan'], ['noor']]], ['S | where User in ("noor", "amara") and not(Result == "failure") | count', [['2']]],
    ['S | where isempty(IP) | extend Who = strcat(User, "!") | project Who', [['noor!']]], ['S | where User !in ("noor") | summarize make_set(User)', [['["amara","farhan"]']]],
    ['S // comment\n| where (N < 2 or N == 6) | project N', [['1'], ['6']]], ['S | summarize First = min(T), Last = max(T) by User | where User == "amara" | extend Gap = Last - First | project Gap', [['00:20:00']]],
    ['S | where IP has "100" | count', [['3']]], ['S | where IP has "10" | count', [['2']]], ['S | project-away T, IP, N | take 1', [['amara', 'failure']]], ['S | extend H = hourofday(T) | where H == 11 | count', [['2']]],
    ['S | where Result != "failure" | summarize avg(N)', [['4.33']]],
  ])('%s', (text, want) => expect(table(text)).toEqual(want));
  it.each([
    ['s | count', /no table called s.*Did you mean S.*capital/], ['S | where user == "x"', /Did you mean User.*capital/], ['S | where Result = "failure"', /two equals/], ['S | were N > 1', /Did you mean where/],
    ['S where N > 1', /\|/], ['S | where Result == "failure', /closing quote/], ['S | where Result', /true or false/], ['S | take', /whole number/], ['', /Start with/], ['S | where T > "2027-01-14"', /datetime/], ['S | where count() > 2', /after summarize/], ['S | sort N', /sort by/],
  ])('explains: %s', (text, message) => expect(() => q(text)).toThrow(message));
  it('compares results by value', () => {
    expect(sameResult(q('S | summarize count() by User'), q('S | summarize Total = count() by User | sort by User asc'))).toBe(true);
    expect(sameResult(q('S | sort by N asc | project N'), q('S | sort by N desc | project N'), true)).toBe(false);
    expect(sameResult(q('S | take 2'), q('S | take 3'))).toBe(false);
  });
  it('orders empty values first', () => expect(compare(null, 1)).toBe(-1));
});
