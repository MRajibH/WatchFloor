export type Meta = { owner: string; group: string; mode: number; time: string };
export type FileNode = Meta & { type: 'file'; content: string; size?: number };
export type DirNode = Meta & { type: 'dir'; children: Record<string, FsNode> };
export type FsNode = FileNode | DirNode;

export type Proc = { pid: number; ppid: number; user: string; cpu: number; mem: number; start: string; command: string };
export type Socket = { proto: 'tcp' | 'udp'; state: string; local: string; peer: string; process: string };
export type NetHost = { ip: string; ms: number; ttl: number; route: [string, string, number][]; silent?: boolean };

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
};

export type Result = { out: string; code: number; clear?: boolean };
export type Run = Result & { line: string; argv: string[]; world: World };
