/** Shapes of every lab file. One file per lab, one engine per kind of lab. */

export type Goal = {
  id: string;
  text: string;
  /** Three hints: a nudge, a pointer, and nearly the answer. */
  hints: [string, string, string];
};

type Base = {
  id: string;
  title: string;
  minutes: number;
  /** One sentence shown before the lab starts. */
  summary: string;
  goals: Goal[];
  /** Shown when every goal is met: what this was in terms of the real job. */
  debrief: string;
  /** Attack labs stay locked until the learner finishes the lesson on permission. */
  needsPledge?: boolean;
};

export type SortLab = Base & {
  engine: 'sort';
  mode: 'groups' | 'order';
  prompt: string;
  groups?: { id: string; label: string }[];
  /** In "order" mode the items are listed in the right order and shown shuffled. */
  items: { id: string; text: string; answer?: string; why: string }[];
  /** Right first time, needed for the second goal. */
  passMark: number;
};

export type ChecklistLab = Base & {
  engine: 'checklist';
  intro: string;
  items: { goal: string; steps: string[]; done: string }[];
};

export type Evidence = { id: string; label: string; kind: 'log' | 'profile' | 'note' | 'map'; body: string; matters: boolean; why: string };

export type AlertLab = Base & {
  engine: 'alert';
  alert: { id: string; title: string; severity: 'Low' | 'Medium' | 'High'; time: string; rule: string; facts: [string, string][] };
  evidence: Evidence[];
  /** How many useful pieces must be opened before deciding. */
  needed: number;
  verdicts: { id: string; label: string; correct: boolean; why: string }[];
  actions: { id: string; label: string; correct: boolean; why: string }[];
  note: { prompt: string; checks: { label: string; test: RegExp }[]; example: string };
};

export type EncoderStep = 'binary' | 'hex' | 'base64' | 'url' | 'rot13';
export type EncoderLab = Base & {
  engine: 'encoder';
  puzzles: { goal: string; from: string; given: string; layers: EncoderStep[]; answer: string }[];
};

export type SubnetLab = Base & { engine: 'subnet'; rounds: { goal: string; kind: 'mask' | 'same' | 'range' | 'fit'; count: number }[] };

export type TerminalLab = Base & {
  engine: 'terminal';
  world: () => import('../../src/lib/engines/shell/types.ts').World;
  intro: string;
  checks: Record<string, (run: import('../../src/lib/engines/shell/types.ts').Run) => boolean>;
  /** Goals the learner meets by typing an answer. */
  answers?: Record<string, { label: string; accept: RegExp }>;
};

/** The same idea as the terminal, on a Windows computer with PowerShell. */
export type PowerShellLab = Base & {
  engine: 'powershell';
  world: () => import('../../src/lib/engines/powershell/types.ts').PsWorld;
  intro: string;
  checks: Record<string, (run: import('../../src/lib/engines/powershell/types.ts').Run) => boolean>;
  answers?: Record<string, { label: string; accept: RegExp }>;
};

/** What a learner reports from a list of recorded things: packets, or events. */
export type Finding =
  | { goal: string; kind: 'select'; prompt: string; accept: number[] }
  | { goal: string; kind: 'answer'; prompt: string; accept: RegExp }
  | { goal: string; kind: 'filter'; prompt: string; shows: number[] };

export type EventLab = Base & {
  engine: 'events';
  intro: string;
  /** The name of the log server or the file, shown above the list. */
  from: string;
  events: () => import('../../src/lib/engines/events.ts').WinEvent[];
  tasks: Finding[];
};

export type Packet = import('../../src/lib/engines/packets.ts').Packet;
export type PacketLab = Base & {
  engine: 'packets';
  intro: string;
  packets: () => Packet[];
  tasks: Finding[];
};

export type PythonLab = Base & {
  engine: 'python';
  intro: string;
  files: () => Record<string, string>;
  /** Environment variables, as os.environ shows them. */
  env?: Record<string, string>;
  starter: string;
  /** Python that ends in a dict of goal id to True or False. Sees the learner's variables, `_output`, and the source in `_code`. */
  check: string;
  solution: string;
};

export type ScriptLab = Base & {
  engine: 'script';
  intro: string;
  /** The file the learner writes, such as check-logins.sh. It lies in the home folder. */
  file: string;
  world: () => import('../../src/lib/engines/shell/types.ts').World;
  starter: string;
  solution: string;
  /** Things worth typing after the script name, offered as buttons. */
  tries: string[];
  /** Each check may run the script as often as it likes, also with other files in place. */
  checks: Record<string, (run: (args?: string, files?: Record<string, string>) => { out: string; code: number }) => boolean>;
};

export type WebLab = Base & { engine: 'web'; scenario: 'sql-login' };

export type SiemLab = Base & {
  engine: 'siem';
  intro: string;
  tables: () => import('../../src/lib/engines/kql/types.ts').Tables;
  tasks: { goal: string; prompt: string; starter: string; solution: string; ordered?: boolean }[];
};

/** One thing in a message that can be looked at more closely, and marked as a warning sign. */
export type Clue = {
  id: string;
  label: string;
  /** What the reader sees at first. */
  text: string;
  /** What appears when the reader looks closer: the real address, the target of a link. */
  closer?: string;
  sign: boolean;
  /** A sign that decides the case. Every one of these must be found. */
  key?: boolean;
  why: string;
};
export type Message = {
  id: string;
  kind: 'mail' | 'text' | 'call';
  from: string;
  subject: string;
  time: string;
  to: string;
  /** The message itself. In a call, what was said. */
  body: string;
  clues: Clue[];
  verdict: string;
  why: string;
};
export type InboxLab = Base & {
  engine: 'inbox';
  intro: string;
  verdicts: { id: string; label: string }[];
  messages: Message[];
  /** Right verdicts at the first try, needed for the second goal. */
  passMark: number;
};

/** A flaw on one system. The four yes-or-no answers decide, and the two numbers are there to be weighed. */
export type Flaw = {
  id: string;
  system: string;
  flaw: string;
  cvss: number;
  /** A probability from 0 to 1. */
  epss: number;
  exploited: boolean;
  exposed: boolean;
  automatable: boolean;
  total: boolean;
  why: string;
};
export type PatchLab = Base & {
  engine: 'patch';
  intro: string;
  flaws: Flaw[];
  question: { prompt: string; options: { id: string; label: string; correct: boolean; why: string }[] };
  memo: { prompt: string; checks: { label: string; test: RegExp }[]; example: string };
};

type Choice = { id: string; label: string; correct: boolean; why: string };
/** The crypto bench. Three benches, and everything on them is calculated for real. */
export type SealLab = Base & {
  engine: 'bench';
  bench: 'seal';
  intro: string;
  /** What lies in the message box at the start of the last part, where two blocks should look alike. */
  repeats: string;
  /** A locked note that somebody sent, and the key that came on another way. */
  note: { from: string; key: string; box: { nonce: string; box: string; tag: string }; label: string; accept: RegExp };
};
export type KeysLab = Base & {
  engine: 'bench';
  bench: 'keys';
  intro: string;
  /** The message to send to Priya, and the one that waits for the learner. */
  send: string;
  waiting: string;
  /** Three notes that claim to come from Tomasz. Only one was signed by him and arrived as he wrote it. */
  notes: { id: string; text: string; signed: 'tomasz' | 'stranger'; original?: string; why: string }[];
};
export type StreamLab = Base & {
  engine: 'bench';
  bench: 'stream';
  intro: string;
  letters: { id: string; time: string; nonce: string; box: string }[];
  pair: [string, string];
  /** The name of the first letter, the one that starts with a well-known word. */
  start: string;
  ask: { label: string; accept: RegExp };
  fix: { prompt: string; options: Choice[] };
};
export type BenchLab = SealLab | KeysLab | StreamLab;

export type Lab =
  | SortLab | ChecklistLab | AlertLab | EncoderLab | SubnetLab | TerminalLab | PowerShellLab | PacketLab | EventLab | PythonLab | ScriptLab | WebLab | SiemLab | InboxLab | PatchLab | BenchLab;

export type LabMeta = Pick<Base, 'id' | 'title' | 'minutes' | 'summary' | 'goals' | 'debrief'> & { engine: Lab['engine']; needsPledge: boolean };
