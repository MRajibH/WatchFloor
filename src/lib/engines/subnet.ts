import { random } from './random.ts';

export const toInt = (ip: string): number | null => {
  const parts = ip.trim().split('.');
  if (parts.length !== 4 || parts.some((p) => !/^\d{1,3}$/.test(p) || Number(p) > 255)) return null;
  return parts.reduce((n, p) => n * 256 + Number(p), 0);
};
export const toIp = (n: number): string => [24, 16, 8, 0].map((s) => Math.floor(n / 2 ** s) % 256).join('.');
export const maskOf = (prefix: number): string => toIp(2 ** 32 - 2 ** (32 - prefix));
export const toBits = (ip: string): string => (toInt(ip) ?? 0).toString(2).padStart(32, '0');

export type Network = { prefix: number; network: string; broadcast: string; first: string; last: string; size: number; usable: number; mask: string };

export function describe(cidr: string): Network | null {
  const [ip = '', p = ''] = cidr.trim().split('/');
  const at = toInt(ip);
  const prefix = /^\d{1,2}$/.test(p) ? Number(p) : NaN;
  if (at === null || !(prefix >= 0 && prefix <= 32)) return null;
  const size = 2 ** (32 - prefix);
  const start = Math.floor(at / size) * size;
  const end = start + size - 1;
  const small = prefix >= 31;
  return {
    prefix, size, mask: maskOf(prefix), network: toIp(start), broadcast: toIp(end),
    first: toIp(small ? start : start + 1), last: toIp(small ? end : end - 1), usable: small ? size : size - 2,
  };
}

export const contains = (cidr: string, ip: string): boolean => {
  const net = describe(cidr);
  const at = toInt(ip);
  return net !== null && at !== null && at >= toInt(net.network)! && at <= toInt(net.broadcast)!;
};

export type SubnetKind = 'mask' | 'same' | 'range' | 'fit';
export type SubnetQuestion = { kind: SubnetKind; ask: string; answer: string; options?: string[]; working: string[]; ip: string; prefix: number };

export function makeQuestion(kind: SubnetKind, seed: number): SubnetQuestion {
  const r = random(seed);
  const host = () => `10.20.${r.int(1, 200)}.${r.int(1, 254)}`;
  if (kind === 'mask') {
    const prefix = r.pick([24, 25, 26, 27, 28]);
    const ip = host();
    const net = describe(`${ip}/${prefix}`)!;
    return {
      kind, ip, prefix, ask: `How many devices fit in ${net.network}/${prefix}?`, answer: String(net.usable),
      working: [`/${prefix} keeps ${prefix} bits fixed and leaves 32 - ${prefix} = ${32 - prefix} bits for devices.`, `${32 - prefix} bits give 2 to the power ${32 - prefix} = ${net.size} addresses.`, `Take away 2, for the network address and the broadcast address: ${net.size} - 2 = ${net.usable}.`],
    };
  }
  if (kind === 'same') {
    const prefix = r.pick([24, 25, 26, 27]);
    const a = host();
    const net = describe(`${a}/${prefix}`)!;
    const wantSame = r.next() < 0.5;
    const base = toInt(net.network)!;
    let b = a;
    while (b === a) b = wantSame ? toIp(base + r.int(1, net.size - 2)) : toIp(base + (prefix === 24 ? net.size : r.pick([-1, 1]) * net.size) + r.int(1, net.size - 2));
    const same = contains(`${a}/${prefix}`, b);
    return {
      kind, ip: a, prefix, ask: `With a /${prefix} mask, are ${a} and ${b} in the same network?`, answer: same ? 'Yes' : 'No', options: ['Yes', 'No'],
      working: [`A /${prefix} network holds ${net.size} addresses.`, `The network of ${a} runs from ${net.network} to ${net.broadcast}.`, `${b} is ${same ? 'inside' : 'outside'} that range, so the answer is ${same ? 'yes. They can talk directly.' : 'no. Their traffic must go through a router.'}`],
    };
  }
  if (kind === 'range') {
    const prefix = r.pick([25, 26, 27, 28]);
    const ip = host();
    const net = describe(`${ip}/${prefix}`)!;
    return {
      kind, ip, prefix, ask: `What is the network address of ${ip}/${prefix}?`, answer: net.network,
      working: [`A /${prefix} network holds ${net.size} addresses, so networks start at 0, ${net.size}, ${net.size * 2} and so on in the last number.`, `The last number here is ${ip.split('.')[3]}. The biggest start that is not above it is ${net.network.split('.')[3]}.`, `The network address is ${net.network}.`],
    };
  }
  const need = r.pick([5, 12, 20, 28, 50, 60, 100, 120]);
  let prefix = 30;
  while (2 ** (32 - prefix) - 2 < need) prefix--;
  const options = [prefix - 1, prefix, prefix + 1, prefix + 2].map((p) => `/${p}`);
  return {
    kind, ip: '10.20.40.0', prefix, ask: `Which is the smallest network that fits ${need} devices?`, answer: `/${prefix}`, options,
    working: [`/${prefix + 1} gives ${2 ** (31 - prefix) - 2} usable addresses. That is too few.`, `/${prefix} gives ${2 ** (32 - prefix) - 2}. That is enough for ${need}.`, `A bigger network would also work, but it wastes addresses and puts more devices within reach of each other.`],
  };
}

export const isAnswer = (q: SubnetQuestion, given: string): boolean =>
  given.trim().toLowerCase().replace(/\s|,/g, '').replace(q.kind === 'range' ? /\/\d+$/ : /$^/, '') === q.answer.toLowerCase();
