import type { WinEvent } from '../events.ts';

/** Everything that can travel down a pipeline. */
export type Value = string | number | boolean | null | Date | Value[] | Obj | Block | Table;
export class Obj {
  /** The .NET type a real computer would name, without the long namespace. */
  type: string;
  props: Record<string, Value>;
  /** What it says when it is used as text. */
  text?: string;
  /** Where it came from, so that Stop-Process or Remove-Item can find it again. */
  from?: unknown;
  constructor(type: string, props: Record<string, Value>, text?: string, from?: unknown) { this.type = type; this.props = props; if (text !== undefined) this.text = text; this.from = from; }
}
/** A piece of code in braces, such as { $_.CPU -gt 10 }. */
export class Block { body: Node[]; params: Param[]; source: string; constructor(body: Node[], params: Param[], source: string) { this.body = body; this.params = params; this.source = source; } }
/** @{ Name = 'x' } */
export class Table { entries: Map<string, [string, Value]> = new Map(); get(k: string) { return this.entries.get(k.toLowerCase())?.[1] ?? null; } set(k: string, v: Value) { this.entries.set(k.toLowerCase(), [this.entries.get(k.toLowerCase())?.[0] ?? k, v]); } }

/** A name from a fixed list, such as Running or Stopped. Windows keeps a number behind it, and sorts by that number. */
export const choice = (name: string, number: number) => new Obj('Enum', {}, name, number);

export type Param = { name: string; type?: string; value?: Node };
/** The parsed form of a line. */
export type Node =
  | { t: 'lit'; v: Value } | { t: 'text'; parts: (string | Node)[] } | { t: 'var'; name: string }
  | { t: 'array'; items: Node[] } | { t: 'list'; body: Node[] } | { t: 'sub'; body: Node[] } | { t: 'hash'; pairs: [Node, Node][] }
  | { t: 'block'; body: Node[]; params: Param[]; source: string } | { t: 'cast'; to: string; of: Node | null } | { t: 'not'; of: Node } | { t: 'neg'; of: Node } | { t: 'join'; of: Node }
  | { t: 'op'; op: string; a: Node; b: Node } | { t: 'prop'; of: Node; name: Node } | { t: 'call'; of: Node; name: string; args: Node[] } | { t: 'static'; type: string; name: string; args: Node[] | null } | { t: 'index'; of: Node; at: Node }
  | { t: 'cmd'; name: Node; args: Arg[]; at: string } | { t: 'pipe'; steps: Node[]; to?: { file: Node; add: boolean }; /** 2> sends the errors away. */ quiet?: boolean }
  | { t: 'set'; to: Node; op: string; value: Node } | { t: 'if'; arms: [Node, Node[]][]; other: Node[] | null } | { t: 'each'; name: string; of: Node; body: Node[] } | { t: 'while'; test: Node; body: Node[] }
  | { t: 'for'; start: Node | null; test: Node | null; step: Node | null; body: Node[] } | { t: 'do'; body: Node[]; test: Node; until: boolean } | { t: 'switch'; how: string; on: Node; arms: [Node | null, Node[]][] } | { t: 'named'; when: 'begin' | 'process' | 'end'; body: Node[] } | { t: 'try'; body: Node[]; fix: Node[] | null; last: Node[] | null } | { t: 'throw'; value: Node | null } | { t: 'bump'; to: Node; by: number }
  | { t: 'function'; name: string; params: Param[]; body: Node[] } | { t: 'return'; value: Node | null } | { t: 'jump'; how: 'break' | 'continue' };
export type Arg = { flag: string; value?: Node } | { value: Node } | { splat: string };

/** A folder, a file, or a registry key. All three sit in one tree, one drive for each top name. */
export type Ace = { who: string; rights: 'F' | 'M' | 'RX' | 'R' | 'W'; deny?: boolean; inherited?: boolean };
export type Item = {
  kind: 'dir' | 'file' | 'key'; name: string; time: string; children?: Record<string, Item>;
  content?: string; size?: number; hidden?: boolean; owner?: string;
  /** Rights set here. Whatever the parents have is inherited, unless `closed`. */
  acl?: Ace[]; closed?: boolean;
  values?: Record<string, string | number>;
  /** Who signed this program, if anyone. */
  signer?: string;
};

export type WinProc = { id: number; parent: number; name: string; path: string; user: string; cpu: number; ws: number; pm: number; npm: number; handles: number; si: number; start: string; line: string };
export type WinService = { name: string; display: string; status: 'Running' | 'Stopped'; start: 'Automatic' | 'Manual' | 'Disabled'; path: string; account: string };
export type Connection = { local: string; lport: number; remote: string; rport: number; state: string; pid: number };
export type Task = { path: string; name: string; state: 'Ready' | 'Running' | 'Disabled'; author: string; execute: string; argument: string; when: string; user: string };
export type LocalUser = { name: string; enabled: boolean; about: string; lastLogon: string | null; passwordSet: string | null };
export type Share = { name: string; path: string; about: string; access: { who: string; right: 'Full' | 'Change' | 'Read' }[] };
export type AdObject = {
  kind: 'user' | 'group' | 'computer' | 'organizationalUnit'; name: string; sam: string; ou: string; enabled: boolean;
  given?: string; surname?: string; title?: string; department?: string; about?: string; created: string; lastLogon?: string | null; passwordSet?: string | null; neverExpires?: boolean;
  /** Members of a group, by account name. */
  members?: string[]; spn?: string[]; encryption?: number; scope?: 'Global' | 'DomainLocal' | 'Universal'; os?: string; ip?: string; locked?: boolean;
};
export type Gpo = { name: string; id: string; created: string; modified: string; status: 'AllSettingsEnabled' | 'AllSettingsDisabled'; links: string[]; settings: { key: string; value: string; data: string | number }[] };
export type Domain = { dns: string; netbios: string; dn: string; dc: string; mode: string; objects: AdObject[]; gpos: Gpo[]; policy: { minLength: number; history: number; maxAge: number; lockout: number; window: number; complex: boolean } };

export type PsWorld = {
  host: string; user: string; domain: string; elevated: boolean; now: string;
  cwd: string; home: string; os: string;
  drives: Record<string, Item>;
  procs: WinProc[]; services: WinService[]; connections: Connection[]; tasks: Task[];
  users: LocalUser[]; groups: Record<string, string[]>;
  shares: Share[];
  /** Groups of the signed-in user, for whoami /groups. */
  memberOf: string[];
  events: () => WinEvent[];
  tickets: { client: string; server: string; enc: string; start: string; end: string }[];
  settings: {
    firewall: Record<'Domain' | 'Private' | 'Public', boolean>; realtime: boolean; smb1: boolean; smbSigning: boolean; bitlocker: { on: boolean; percent: number; protectors: string[] };
    features: Record<string, boolean>; address: { ip: string; prefix: number; gateway: string; dns: string; dhcp: boolean; mac: string };
    /** What the Security log records, by the names that auditpol uses. */
    audit: Record<string, { success: boolean; failure: boolean }>;
    /** Set when a change needs a restart first. */
    pending: string[];
  };
  ad: Domain | null;
  history: string[];
  /** The name this computer will have after a restart. */
  nextName?: string;
};

export type Run = { line: string; out: string; ok: boolean; clear?: boolean; /** Commands that ran, by their full names. */ used: string[]; /** What came out of the pipeline, before it became text. */ values: Value[]; world: PsWorld };
export class PsError extends Error {}
