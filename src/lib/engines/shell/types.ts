export type Meta = { owner: string; group: string; mode: number; time: string };
export type FileNode = Meta & { type: 'file'; content: string; size?: number };
export type DirNode = Meta & { type: 'dir'; children: Record<string, FsNode> };
export type FsNode = FileNode | DirNode;

export type Proc = { pid: number; ppid: number; user: string; cpu: number; mem: number; start: string; command: string };
export type Socket = { proto: 'tcp' | 'udp'; state: string; local: string; peer: string; process: string };
export type NetHost = { ip: string; ms: number; ttl: number; route: [string, string, number][]; silent?: boolean };
export type Service = {
  name: string; about: string; active: boolean; enabled: boolean; since: string;
  /** The unit file that describes it. */
  unit: string;
  /** What runs, and what listens, while it is active. */
  procs: Proc[]; sockets: Socket[];
  /** The settings it reads when it starts, and what it read last time. */
  config?: string; loaded?: string;
  pkg?: string;
};
export type Pkg = { version: string; next?: string; about: string };
export type Rule = { action: 'ALLOW' | 'DENY'; to: string; from: string };

/** A server that speaks TLS: what it offers, and the certificates it sends, the leaf first. */
export type TlsServer = { ip: string; versions: ('TLSv1.3' | 'TLSv1.2')[]; group: string; group12: string; cipher12: string; chain: string[] };

export type World = {
  host: string;
  system: string;
  user: string;
  uid: number;
  groups: string[];
  home: string;
  cwd: string;
  /** May this user run sudo? */
  sudo: boolean;
  /** The clock on this machine, such as "Thu Jan 14 09:12:40 2027". */
  date: string;
  root: DirNode;
  procs: Proc[];
  sockets: Socket[];
  interfaces: { name: string; mac: string; ip: string; prefix: number; ipv6?: string }[];
  gateway: string;
  neighbours: { ip: string; mac: string }[];
  /** Names and addresses that ping and traceroute can reach. */
  hosts: Record<string, NetHost>;
  dns: { server: string; records: { name: string; type: string; ttl: number; value: string }[] };
  history: string[];
  services?: Service[];
  packages?: Record<string, Pkg>;
  firewall?: { on: boolean; incoming: 'deny' | 'allow'; rules: Rule[] };
  /** Lines of the system journal: "Jan 22 02:14:07 host unit[pid]: text". */
  journal?: string[];
  logins?: string[];
  /** The certificates that openssl can read here, the roots that this computer trusts, and the servers it can reach. */
  tls?: { certs: { pem: string; text: string; print: string }[]; trusted: string[]; servers: Record<string, TlsServer> };
  web?: Record<string, { status: number; headers?: Record<string, string>; body: string }>;
};

/** `late` holds messages that come after the output. `blank` prints an empty line, and `bare` leaves out the line end, as echo -n does. */
export type Result = { out: string; err?: string; late?: string; code: number; clear?: boolean; blank?: boolean; bare?: boolean };
/** What one typed line did. `out` is everything that appeared on the screen. */
export type Run = { out: string; code: number; clear?: boolean; line: string; argv: string[]; world: World };
export type Cmd = { help: string; group: string; run: (args: string[], w: World, stdin: string | null) => Result };
