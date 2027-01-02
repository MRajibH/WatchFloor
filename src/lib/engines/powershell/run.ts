import { aliases } from './aliases.ts';
import { directoryCommands } from './directory.ts';
import { computerCommands } from './computer.ts';
import { fileCommands } from './files.ts';
import { render } from './format.ts';
import { objectCommands } from './objects.ts';
import { parse } from './parse.ts';
import { itemAt, resolve } from './tree.ts';
import { type Arg, Block, type Node, Obj, type Param, PsError, type PsWorld, type Run, Table, type Value } from './types.ts';
import { at, callMethod, cast, listOf, member, num, operate, own, statics, text, toDate, truthy, unwrap } from './values.ts';

type Scope = { vars: Map<string, Value>; up: Scope | null };
type Screen = { value: Value } | { text: string };
type Fn = { name: string; params: Param[]; body: Node[] };
type Shell = { scope: Scope; root: Scope; functions: Map<string, Fn>; screen: Screen[]; used: string[]; steps: number; quiet: number; stop: boolean; clear: boolean; failed: boolean; /** For $?: did the last command work? */ good: boolean };

/** What a command gets: its parameters, what came down the pipe, and the computer. */
export type Ctx = {
  w: PsWorld; name: string; input: Value[]; piped: boolean;
  has: (n: string) => boolean; raw: (n: string) => Value; str: (n: string, other?: string) => string; strs: (n: string) => string[]; num: (n: string, other?: number) => number;
  /** False only for -Name:$false. */
  on: (n: string) => boolean;
  /** Runs a block with $_ set. */
  call: (b: Value, on?: Value) => Value[];
  error: (message: string) => void; print: (t: string) => void;
  /** With -WhatIf, says what would happen and answers no. */
  should: (action: string, target: string) => boolean;
  /** Stops if the window does not run as administrator. */
  admin: () => void;
  sh: Shell; commands: Record<string, Cmd>; clear: () => void;
};
export type Cmd = { /** "Name:0 Id Force?" : a number is a position, and ? marks a switch. */ params: string; help: string; example?: string; module?: string; run: (c: Ctx) => Value | Value[] | void };

const kindOf = (m: string) => (/is not recognized/.test(m) ? 'CommandNotFoundException' : /Cannot find path/.test(m) ? 'ItemNotFoundException' : 'RuntimeException');

class Leave extends Error { how: 'return' | 'break' | 'continue' | 'exit'; constructor(how: Leave['how']) { super(how); this.how = how; } }

export const commands: Record<string, Cmd> = { ...objectCommands, ...fileCommands, ...computerCommands, ...directoryCommands };
const lower = new Map(Object.keys(commands).map((k) => [k.toLowerCase(), k]));
const shared = ['ErrorAction', 'Verbose?', 'WhatIf?', 'Confirm?', 'OutVariable', 'WarningAction', 'Debug?'];

const spec = (params: string) => [...params.split(' ').filter(Boolean), ...shared].map((p) => { const m = /^(\w+)(\?)?(?::(\d))?$/.exec(p)!; return { name: m[1]!, flag: Boolean(m[2]), place: m[3] === undefined ? -1 : Number(m[3]) }; });

function lookupVar(sh: Shell, w: PsWorld, raw: string): Value {
  const n = raw.toLowerCase();
  if (n.startsWith('env:')) { const env = environment(w); return own(env, n.slice(4)) ?? null; }
  const short = n.replace(/^(global|script|local|using):/, '');
  for (let s: Scope | null = sh.scope; s; s = s.up) if (s.vars.has(short)) return s.vars.get(short)!;
  const fixed: Record<string, () => Value> = {
    true: () => true, false: () => false, null: () => null, home: () => w.home, pwd: () => new Obj('System.Management.Automation.PathInfo', { Path: w.cwd }, w.cwd), '?': () => sh.good, pid: () => 6120,
    psversiontable: () => { const t = new Table(); for (const [k, v] of [['PSVersion', '5.1.26200.7462'], ['PSEdition', 'Desktop'], ['CLRVersion', '4.0.30319.42000'], ['WSManStackVersion', '3.0']] as const) t.set(k, v); return t; },
    errorview: () => 'NormalView', erroractionpreference: () => 'Continue',
  };
  return own(fixed, short)?.() ?? null;
}
export const environment = (w: PsWorld): Record<string, string> => {
  const user = w.user.split('\\').at(-1)!;
  return { username: user, userdomain: w.domain, computername: w.host, userprofile: w.home, appdata: `${w.home}\\AppData\\Roaming`, localappdata: `${w.home}\\AppData\\Local`, temp: `${w.home}\\AppData\\Local\\Temp`, tmp: `${w.home}\\AppData\\Local\\Temp`, public: 'C:\\Users\\Public', windir: 'C:\\Windows', systemroot: 'C:\\Windows', systemdrive: 'C:', programfiles: 'C:\\Program Files', programdata: 'C:\\ProgramData', path: 'C:\\Windows\\system32;C:\\Windows;C:\\Windows\\System32\\Wbem;C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\', os: 'Windows_NT', processor_architecture: 'AMD64' };
};

function evaluator(sh: Shell, w: PsWorld) {
  const step = () => { if (++sh.steps > 60_000) throw new PsError('This has run for a very long time, so the practice computer stopped it. Does a loop never end?'); };
  const error = (message: string) => { sh.good = false; if (sh.quiet && !sh.stop) return; sh.failed = true; if (sh.stop) throw new PsError(message); sh.screen.push({ text: message }); };
  const setVar = (raw: string, v: Value) => {
    const n = raw.toLowerCase();
    if (['true', 'false', 'null', 'home', 'pid', 'psversiontable'].includes(n)) throw new PsError(`Cannot overwrite variable ${raw} because it is read-only or constant.`);
    if (n.startsWith('env:')) throw new PsError('Changing environment variables is not part of this practice computer.');
    const wide = /^(global|script):/.test(n);
    (wide ? sh.root : sh.scope).vars.set(n.replace(/^(global|script|local):/, ''), v);
  };
  /** The value of one expression. A pipeline inside an expression gives one value, a list, or nothing. */
  const value = (n: Node): Value => {
    step();
    switch (n.t) {
      case 'lit': return n.v;
      case 'text': return n.parts.map((p) => (typeof p === 'string' ? p : text(value(p)))).join('');
      case 'var': return lookupVar(sh, w, n.name);
      case 'array': return n.items.map(value);
      case 'list': return gather(n.body);
      case 'sub': return unwrap(gather(n.body));
      case 'hash': { const t = new Table(); for (const [k, v] of n.pairs) t.set(text(value(k)), value(v)); return t; }
      case 'block': return new Block(n.body, n.params, n.source);
      case 'cast': if (!n.of) return n.to;
        // [int][char]'A' asks for the number of a letter.
        if (/^int/.test(n.to) && n.of.t === 'cast' && n.of.to === 'char') return text(value(n.of)).charCodeAt(0); if (n.to === 'datetime') return toDate(value(n.of)); return cast(n.to, value(n.of));
      case 'not': return !truthy(value(n.of));
      case 'neg': return -num(value(n.of));
      case 'join': return listOf(value(n.of)).map(text).join('');
      case 'op': {
        const a = value(n.a);
        if (n.op === 'and' && !truthy(a)) return false;
        if (n.op === 'or' && truthy(a)) return true;
        const b = n.op.startsWith('is') && n.b.t === 'cast' && !n.b.of ? n.b.to : value(n.b);
        return operate(n.op, a, b, (m) => sh.scope.vars.set('matches', m));
      }
      case 'prop': return member(value(n.of), text(value(n.name)));
      case 'call': return callMethod(value(n.of), n.name, n.args.map(value));
      case 'static':
        if (n.type === 'datetime' && ['now', 'today', 'utcnow'].includes(n.name.toLowerCase())) { const d = at(w.now); return n.name.toLowerCase() === 'today' ? new Date(Math.floor(d.getTime() / 864e5) * 864e5) : d; }
        return statics(n.type, n.name, n.args?.map(value) ?? null);
      case 'index': {
        const v = value(n.of);
        const k = value(n.at);
        if (v instanceof Table) return v.get(text(k));
        const from = (i: number): Value => { const l = typeof v === 'string' ? [...v] : listOf(v); return l.at(i) ?? null; };
        return Array.isArray(k) ? k.map((x) => from(num(x))) : from(num(k));
      }
      // ($x = 5) gives the value it has just stored.
      case 'set': statement(n, () => {}); return n.to.t === 'array' ? n.to.items.map(value) : value(n.to);
      default: return unwrap(gather([n]));
    }
  };
  const gather = (body: Node[]): Value[] => { const out: Value[] = []; exec(body, (v) => void out.push(v)); return out; };
  const spread = (v: Value, emit: (v: Value) => void) => { if (Array.isArray(v)) v.forEach(emit); else if (v !== null) emit(v); };

  const exec = (body: Node[], emit: (v: Value) => void): void => { for (const n of body) statement(n, emit); };
  const statement = (n: Node, emit: (v: Value) => void): void => {
    step();
    switch (n.t) {
      case 'set': {
        if (n.value.t === 'set') statement(n.value, emit); // $a = $b = 3
        const right = n.value.t === 'set' ? value(n.value.to) : unwrap(gather([n.value]));
        // @( ) stays a list, even with one thing in it or none.
        const keep = n.value.t === 'list' || n.value.t === 'array' ? listOf(right) : right;
        const before = n.op === '=' ? null : value(n.to);
        const v = n.op === '=' ? keep : operate(n.op[0]!, before, right, () => {});
        if (n.to.t === 'array') { const all = listOf(v); const last = n.to.items.length - 1; n.to.items.forEach((x, k) => x.t === 'var' && setVar(x.name, k < last ? (all[k] ?? null) : unwrap(all.slice(k)))); return; }
        if (n.to.t === 'var') setVar(n.to.name, v);
        else if (n.to.t === 'prop' || n.to.t === 'index') {
          const on = value(n.to.of);
          const key = value(n.to.t === 'prop' ? n.to.name : n.to.at);
          if (on instanceof Table) on.set(text(key), v);
          else if (Array.isArray(on) && n.to.t === 'index') on[num(key)] = v;
          else if (on instanceof Obj) { const k = Object.keys(on.props).find((x) => x.toLowerCase() === text(key).toLowerCase()); if (!k) throw new PsError(`The property '${text(key)}' cannot be found on this object. Verify that the property exists and can be set.`); on.props[k] = v; }
          else throw new PsError('You can only set a value in a variable, a table, or an object.');
        }
        return;
      }
      case 'if': for (const [test, then] of n.arms) if (truthy(value(test))) return exec(then, emit); if (n.other) exec(n.other, emit); return;
      case 'each': for (const v of listOf(value(n.of))) { sh.scope.vars.set(n.name.toLowerCase(), v); if (!looped(() => exec(n.body, emit))) break; } return;
      case 'while': while (truthy(value(n.test))) { step(); if (!looped(() => exec(n.body, emit))) break; } return;
      case 'for': if (n.start) statement(n.start, () => {}); while (!n.test || truthy(value(n.test))) { step(); if (!looped(() => exec(n.body, emit))) break; if (n.step) statement(n.step, () => {}); } return;
      case 'do': do { step(); if (!looped(() => exec(n.body, emit))) break; } while (truthy(value(n.test)) !== n.until); return;
      case 'bump': return statement({ t: 'set', to: n.to, op: n.by > 0 ? '+=' : '-=', value: { t: 'lit', v: 1 } }, emit);
      case 'named': return exec(n.body, emit);
      case 'switch': {
        for (const v of listOf(value(n.on))) {
          const had = sh.scope.vars.get('_');
          sh.scope.vars.set('_', v);
          let hit = false;
          const go = looped(() => { for (const [test, then] of n.arms) { const t = test && value(test); if (test ? (t instanceof Block ? truthy(unwrap(gather(t.body))) : truthy(operate({ wildcard: 'like', regex: 'match', casesensitive: 'ceq' }[n.how] ?? 'eq', v, t, () => {}))) : !hit) { hit = true; exec(then, emit); } } });
          if (had === undefined) sh.scope.vars.delete('_'); else sh.scope.vars.set('_', had);
          if (!go) break;
        }
        return;
      }
      case 'try': {
        const stopped = sh.stop;
        const scope = sh.scope;
        try { exec(n.body, emit); } catch (e) {
          if (!(e instanceof PsError) || !n.fix) throw e;
          sh.stop = stopped; sh.scope = scope; sh.failed = false;
          const had = sh.scope.vars.get('_');
          sh.scope.vars.set('_', new Obj('System.Management.Automation.ErrorRecord', { Exception: new Obj(`System.Management.Automation.${kindOf(e.message)}`, { Message: e.message }, e.message) }, e.message));
          try { exec(n.fix, emit); } finally { if (had === undefined) sh.scope.vars.delete('_'); else sh.scope.vars.set('_', had); }
        } finally { if (n.last) exec(n.last, emit); }
        return;
      }
      case 'throw': throw new PsError(n.value ? text(value(n.value)) : 'ScriptHalted');
      case 'function': sh.functions.set(n.name.toLowerCase(), { name: n.name, params: n.params, body: n.body }); return;
      case 'return': if (n.value) statement(n.value, emit); throw new Leave('return');
      case 'jump': throw new Leave(n.how);
      case 'pipe': sh.quiet += n.quiet ? 1 : 0; try { return pipe(n, emit); } finally { sh.quiet -= n.quiet ? 1 : 0; }
      case 'cmd': return command(n, [], false, emit);
      default: spread(value(n), emit);
    }
  };
  const looped = (go: () => void): boolean => { try { go(); return true; } catch (e) { if (e instanceof Leave && e.how === 'continue') return true; if (e instanceof Leave && e.how === 'break') return false; throw e; } };

  const pipe = (n: Extract<Node, { t: 'pipe' }>, emit: (v: Value) => void) => {
    let flow: Value[] = [];
    n.steps.forEach((s, i) => {
      const last = i === n.steps.length - 1 && !n.to;
      if (i === 0) { if (last) statement(s, emit); else flow = gather([s]); return; }
      const next: Value[] = [];
      command(s as Extract<Node, { t: 'cmd' }>, flow, true, last ? emit : (v) => void next.push(v));
      flow = next;
    });
    if (!n.to) return;
    const file = text(value(n.to.file));
    if (!file) return; // > $null throws the output away
    commands[n.to.add ? 'Add-Content' : 'Out-File']!.run(context(n.to.add ? 'Add-Content' : 'Out-File', [{ value: { t: 'lit', v: file } }], n.to.add ? [render(flow)] : flow, true));
  };

  /** @name spreads a table into parameters. */
  const spreadOut = (args: Arg[]): Arg[] => args.flatMap((a): Arg[] => {
    if (!('splat' in a)) return [a];
    const v = lookupVar(sh, w, a.splat);
    return v instanceof Table ? [...v.entries.values()].map(([flag, x]) => ({ flag, value: { t: 'lit', v: x } })) : listOf(v).map((x) => ({ value: { t: 'lit', v: x } }));
  });
  const command = (given: Extract<Node, { t: 'cmd' }>, input: Value[], piped: boolean, emit: (v: Value) => void): void => {
    const n = given.args.some((a) => 'splat' in a) ? { ...given, args: spreadOut(given.args) } : given;
    const called = value(n.name);
    if (called instanceof Block) { call(called.params, called.body, n.args, input, emit, null); return; }
    const name = text(called);
    if (!name) throw new PsError('The expression after & did not give the name of a command.');
    if (name.toLowerCase() === 'exit') throw new Leave('exit');
    const fn = sh.functions.get(name.toLowerCase());
    if (fn) return call(fn.params, fn.body, n.args, input, emit, null);
    const real = lower.get((own(aliases, name.toLowerCase()) ?? name).toLowerCase()) ?? lower.get(name.toLowerCase().replace(/\.exe$/, ''));
    if (real) {
      const c = context(real, n.args, input, piped);
      sh.used.push(real);
      const wish = c.str('ErrorAction') || text(lookupVar(sh, w, 'ErrorActionPreference'));
      const quiet = /^(silentlycontinue|ignore|0)$/i.test(wish);
      const stop = /^stop$/i.test(wish);
      sh.good = true;
      sh.quiet += quiet ? 1 : 0;
      const before = sh.stop;
      if (stop) sh.stop = true;
      try { const out = commands[real]!.run(c); if (out !== undefined) spread(out, emit); } catch (e) { if (!(e instanceof PsError) || sh.stop) throw e; error(`${real} : ${e.message}`); } finally { sh.quiet -= quiet ? 1 : 0; sh.stop = before; }
      return;
    }
    if (/\.ps1$/i.test(name)) {
      const f = itemAt(w, resolve(w, name));
      if (!f || f.kind !== 'file') throw new PsError(`The term '${name}' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.`);
      if (!/[\\/]/.test(name)) throw new PsError(`The term '${name}' is not recognized. PowerShell does not run scripts from the current folder unless you say so. If you trust this script, type ".\\${name}".`);
      sh.used.push(name.split(/[\\/]/).at(-1)!);
      const p = parse(f.content ?? '');
      return call(p.params, p.body, n.args, input, emit, 'script');
    }
    const near = close(name);
    throw new PsError(`The term '${name}' is not recognized as the name of a cmdlet, function, script file, or operable program. Check the spelling of the name, or if a path was included, verify that the path is correct and try again.${near.length ? `\nSimilar names on this practice computer: ${near.join(', ')}` : ''}`);
  };

  /** Runs a function, a script, or a block with its own variables. */
  const call = (params: Param[], body: Node[], args: Arg[], input: Value[], emit: (v: Value) => void, kind: 'script' | null) => {
    const up = sh.scope;
    const scope: Scope = { vars: new Map(), up };
    const free: Value[] = [];
    const given = new Set<string>();
    for (let k = 0; k < args.length; k++) {
      const a = args[k]!;
      if ('flag' in a) {
        const p = params.find((x) => x.name.toLowerCase() === a.flag.toLowerCase()) ?? params.find((x) => x.name.toLowerCase().startsWith(a.flag.toLowerCase()));
        if (!p) { free.push(`-${a.flag}`); continue; }
        const next = args[k + 1];
        const v = a.value ? value(a.value) : p.type === 'switch' ? true : next && 'value' in next && !('flag' in next) ? (k++, value(next.value)) : true;
        scope.vars.set(p.name.toLowerCase(), v);
        given.add(p.name);
      } else if ('value' in a) free.push(value(a.value));
    }
    for (const p of params) if (!given.has(p.name) && p.type !== 'switch') { const v = free.length ? free.shift()! : undefined; if (v !== undefined) { scope.vars.set(p.name.toLowerCase(), v); given.add(p.name); } }
    scope.vars.set('args', free);
    scope.vars.set('input', input);
    sh.scope = scope;
    depth++;
    try {
      if (depth > 60) throw new PsError('The script failed due to call depth overflow.');
      for (const p of params) if (!given.has(p.name)) scope.vars.set(p.name.toLowerCase(), p.value ? value(p.value) : p.type === 'switch' ? false : null);
      for (const p of params) if (p.type && p.type !== 'switch' && scope.vars.get(p.name.toLowerCase()) !== null) scope.vars.set(p.name.toLowerCase(), cast(p.type.replace(/^system\./, ''), scope.vars.get(p.name.toLowerCase())!));
      if (!body.some((x) => x.t === 'named')) exec(body, emit);
      else for (const when of ['begin', 'process', 'end'] as const) for (const part of body) if (part.t === 'named' && part.when === when) { if (when !== 'process') exec(part.body, emit); else for (const v of input.length ? input : [null]) { scope.vars.set('_', v); looped(() => exec(part.body, emit)); } } } catch (e) { if (!(e instanceof Leave) || !(e.how === 'return' || (e.how === 'exit' && kind === 'script'))) throw e; } finally { sh.scope = up; depth--; }
  };
  let depth = 0;

  const context = (name: string, args: Arg[], input: Value[], piped: boolean): Ctx => {
    const known = spec(commands[name]!.params);
    const got = new Map<string, Value>();
    const free: Value[] = [];
    for (let k = 0; k < args.length; k++) {
      const a = args[k]!;
      if (!('flag' in a)) { if ('value' in a) free.push(value(a.value)); continue; }
      const f = a.flag.toLowerCase();
      const hits = known.filter((p) => p.name.toLowerCase() === f);
      const p = hits[0] ?? (() => { const some = known.filter((x) => x.name.toLowerCase().startsWith(f)); if (some.length > 1) throw new PsError(`Parameter cannot be processed because the parameter name '${a.flag}' is ambiguous. Possible matches include: ${some.map((x) => `-${x.name}`).join(' ')}.`); return some[0]; })() ?? (f === 'ea' ? known.find((x) => x.name === 'ErrorAction') : undefined);
      if (!p) throw new PsError(`${name} : A parameter cannot be found that matches parameter name '${a.flag}'.`);
      const next = args[k + 1];
      if (p.flag) got.set(p.name, a.value ? truthy(value(a.value)) : true);
      else if (a.value) got.set(p.name, value(a.value));
      else if (next && 'value' in next && !('flag' in next)) { k++; got.set(p.name, value(next.value)); } else throw new PsError(`${name} : Missing an argument for parameter '${p.name}'. Specify a parameter of type 'System.String' and try again.`);
    }
    const places = known.filter((p) => p.place >= 0 && !got.has(p.name)).sort((a, b) => a.place - b.place);
    for (const v of free) { const p = places.shift(); if (!p) { if (!/^[A-Z]/.test(name) || name === 'Write-Output') { got.set('rest', [...listOf(got.get('rest')), v]); continue; } throw new PsError(`${name} : A positional parameter cannot be found that accepts argument '${text(v)}'.`); } got.set(p.name, v); }
    return {
      w, name, input, piped, sh, commands,
      has: (n) => got.has(n) && got.get(n) !== false, raw: (n) => got.get(n) ?? null, str: (n, other = '') => (got.has(n) ? text(got.get(n)) : other), strs: (n) => listOf(got.get(n)).map(text), num: (n, other = 0) => (got.has(n) ? num(got.get(n)) : other),
      on: (n) => got.get(n) !== false,
      call: (b, on) => {
        if (!(b instanceof Block)) return [b];
        const had = sh.scope.vars.get('_');
        if (on !== undefined) { sh.scope.vars.set('_', on); sh.scope.vars.set('psitem', on); }
        try { return gather(b.body); } catch (e) { if (e instanceof Leave && e.how === 'return') return []; throw e; } finally { if (on !== undefined) { if (had === undefined) sh.scope.vars.delete('_'); else sh.scope.vars.set('_', had); } }
      },
      error: (m) => error(`${name} : ${m}`), print: (t) => void sh.screen.push({ text: t }),
      should: (action, target) => { if (got.get('WhatIf') !== true) return true; sh.screen.push({ text: `What if: Performing the operation "${action}" on target "${target}".` }); return false; },
      admin: () => { if (!w.elevated) throw new PsError('Access is denied. Start PowerShell with "Run as administrator" and try again.'); },
      clear: () => { sh.clear = true; },
    };
  };
  return { exec, error };
}

function close(name: string): string[] {
  const n = name.toLowerCase();
  const pairs = (t: string) => new Set(Array.from({ length: Math.max(0, t.length - 1) }, (_, i) => t.slice(i, i + 2)));
  const a = pairs(n);
  return Object.keys(commands).map((k) => { const b = pairs(k.toLowerCase()); let both = 0; for (const x of a) if (b.has(x)) both++; return [k, (2 * both) / (a.size + b.size || 1)] as const; }).filter(([, s]) => s > 0.6).sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k]) => k);
}

const shells = new WeakMap<PsWorld, Shell>();

/** Runs what was typed. The computer changes in place, and variables stay for the next line. */
export function runPs(line: string, w: PsWorld): Run {
  let sh = shells.get(w);
  if (!sh) { const root: Scope = { vars: new Map(), up: null }; sh = { scope: root, root, functions: new Map(), screen: [], used: [], steps: 0, quiet: 0, stop: false, clear: false, failed: false, good: true }; shells.set(w, sh); }
  Object.assign(sh, { scope: sh.root, screen: [], used: [], steps: 0, quiet: 0, stop: false, clear: false });
  const typed = line.trim();
  if (typed) w.history.push(typed);
  const { exec, error } = evaluator(sh, w);
  const values: Value[] = [];
  sh.failed = false;
  const screen = sh.screen;
  try { exec(parse(line).body, (v) => { screen.push({ value: v }); values.push(v); }); } catch (e) {
    if (e instanceof PsError) { sh.stop = false; error(e.message); } else if (!(e instanceof Leave)) throw e;
  }
  // Text and errors appear where they happened, and values between them share one table.
  const parts: string[] = [];
  let group: Value[] = [];
  const flush = () => { if (group.length) parts.push(render(group)); group = []; };
  for (const s of screen) if ('value' in s) group.push(s.value); else { flush(); parts.push(s.text); }
  flush();
  return { line: typed, out: parts.join('\n').replace(/^\n+(?=\S)/, '\n').replace(/\s+$/, ''), ok: !sh.failed, used: sh.used, values, world: w, ...(sh.clear ? { clear: true } : {}) };
}
