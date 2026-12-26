import { sha256 } from '../sha256.ts';
import { toInt, toIp } from '../subnet.ts';
import { can, dir, file, lookup, modeText, newMode, parent, resolve, sizeOf } from './fs.ts';
import type { FsNode, Result, Run, World } from './types.ts';

type Cmd = { help: string; run: (args: string[], w: World, stdin: string | null) => Result };
const ok = (out = ''): Result => ({ out, code: 0 });
const bad = (out: string, code = 1): Result => ({ out, code });
const lines = (text: string) => (text === '' ? [] : text.replace(/\n$/, '').split('\n'));

/** Splits "-la dir -n 5" into flags, values, and the rest. */
function options(args: string[], withValue = '') {
  const flags = new Map<string, string>();
  const rest: string[] = [];
  let only = false;
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (only || a === '-' || !a.startsWith('-')) rest.push(a);
    else if (a === '--') only = true;
    else if (a.startsWith('--')) { const [k, v] = a.slice(2).split('='); flags.set(k!, v ?? ''); }
    else if (/^-\d+$/.test(a) && withValue.includes('n')) flags.set('n', a.slice(1));
    else for (let j = 1; j < a.length; j++) {
      const f = a[j]!;
      if (withValue.includes(f)) { flags.set(f, a.slice(j + 1) || (args[++i] ?? '')); break; }
      flags.set(f, '');
    }
  }
  return { flags, rest, has: (...names: string[]) => names.some((n) => flags.has(n)) };
}
const strange = (cmd: string, flags: Map<string, string>, known: string): Result | null => {
  const f = [...flags.keys()].find((x) => x.length === 1 && !known.includes(x));
  return f ? bad(`${cmd}: invalid option -- '${f}'\nThis practice shell knows: ${[...known].map((k) => `-${k}`).join(' ')}`, 2) : null;
};

function read(cmd: string, w: World, paths: string[], stdin: string | null): { texts: [string, string][]; errors: string[] } {
  if (!paths.length) return { texts: stdin === null ? [] : [['', stdin]], errors: stdin === null ? [`${cmd}: give me a file, or send text in with a | sign`] : [] };
  const texts: [string, string][] = [];
  const errors: string[] = [];
  for (const p of paths) {
    const f = lookup(w, p);
    if ('error' in f) errors.push(`${cmd}: ${p}: ${f.error}`);
    else if (f.node.type === 'dir') errors.push(`${cmd}: ${p}: Is a directory`);
    else if (!can(w, f.node, 4)) errors.push(`${cmd}: ${p}: Permission denied`);
    else texts.push([p, f.node.content]);
  }
  return { texts, errors };
}
const join = (out: string[], errors: string[]): Result => ({ out: [...errors, ...out].join('\n'), code: errors.length ? 1 : 0 });
const pattern = (text: string, flags: string) => { try { return new RegExp(text, flags); } catch { return null; } };
const human = (n: number) => (n < 1024 ? String(n) : n < 1048576 ? `${(n / 1024).toFixed(1)}K` : n < 1073741824 ? `${(n / 1048576).toFixed(1)}M` : `${(n / 1073741824).toFixed(1)}G`);
const longLine = (node: FsNode, name: string, h: boolean) => `${modeText(node)} ${node.type === 'dir' ? 2 : 1} ${node.owner.padEnd(9)} ${node.group.padEnd(9)} ${(h ? human(sizeOf(node)) : String(sizeOf(node))).padStart(8)} ${node.time} ${name}`;

export const commands: Record<string, Cmd> = {
  help: { help: 'List the commands in this practice shell', run: () => ok(`Commands here:\n${Object.entries(commands).map(([n, c]) => `  ${n.padEnd(11)} ${c.help}`).join('\n')}\n\nJoin commands with |, save output with > file, and use the up arrow for earlier commands.`) },
  man: { help: 'Say what a command does', run: ([name]) => (name && commands[name] ? ok(`${name}: ${commands[name].help}`) : bad(name ? `No manual entry for ${name}` : 'What manual page do you want?')) },
  pwd: { help: 'Show the folder you are in', run: (_, w) => ok(w.cwd) },
  whoami: { help: 'Show your username', run: (_, w) => ok(w.user) },
  id: { help: 'Show your user number and groups', run: (_, w) => ok(`uid=${w.uid}(${w.user}) gid=${w.uid}(${w.groups[0]}) groups=${w.groups.join(',')}`) },
  hostname: { help: "Show this computer's name", run: (_, w) => ok(w.host) },
  uname: { help: 'Show the kernel. Add -a for everything', run: (a, w) => ok(a.includes('-a') ? w.system : a.includes('-r') ? w.system.split(' ')[2]! : 'Linux') },
  date: { help: 'Show the date and time', run: (_, w) => ok(w.date) },
  echo: { help: 'Print text', run: (a) => ok(a[0] === '-n' ? a.slice(1).join(' ') : a.join(' ')) },
  clear: { help: 'Clear the screen', run: () => ({ out: '', code: 0, clear: true }) },
  history: { help: 'Show the commands you have typed', run: (_, w) => ok(w.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join('\n')) },
  cd: {
    help: 'Move to another folder. "cd .." goes up',
    run: ([to = '~'], w) => {
      const f = lookup(w, to);
      if ('error' in f) return bad(`cd: ${to}: ${f.error}`);
      if (f.node.type !== 'dir') return bad(`cd: ${to}: Not a directory`);
      if (!can(w, f.node, 1)) return bad(`cd: ${to}: Permission denied`);
      w.cwd = resolve(w, to);
      return ok();
    },
  },
  ls: {
    help: 'List files. -l shows details, -a shows hidden files',
    run: (args, w) => {
      const { flags, rest, has } = options(args);
      const wrong = strange('ls', flags, 'lahdt1');
      if (wrong) return wrong;
      const out: string[] = [];
      const errors: string[] = [];
      for (const p of rest.length ? rest : ['.']) {
        const f = lookup(w, p);
        if ('error' in f) { errors.push(`ls: cannot access '${p}': ${f.error}`); continue; }
        if (f.node.type === 'file' || has('d')) { out.push(has('l') ? longLine(f.node, p, has('h')) : p); continue; }
        if (!can(w, f.node, 4)) { errors.push(`ls: cannot open directory '${p}': Permission denied`); continue; }
        const names = Object.entries(f.node.children).filter(([n]) => has('a') || !n.startsWith('.')).sort(([a], [b]) => a.replace(/^\./, '').localeCompare(b.replace(/^\./, '')));
        if (rest.length > 1) out.push(`${p}:`);
        if (has('l')) {
          if (has('a')) out.push(longLine(f.node, '.', has('h')));
          out.push(...names.map(([n, x]) => longLine(x, n, has('h'))));
        } else if (names.length) out.push(names.map(([n, x]) => (x.type === 'dir' ? `${n}/` : n)).join(has('1') ? '\n' : '  '));
      }
      return join(out, errors);
    },
  },
  cat: { help: 'Show a whole file', run: (a, w, s) => { const { texts, errors } = read('cat', w, a.filter((x) => x !== '-n'), s); return join(texts.map(([, t]) => (a.includes('-n') ? lines(t).map((l, i) => `${String(i + 1).padStart(6)}  ${l}`).join('\n') : t.replace(/\n$/, ''))), errors); } },
  head: { help: 'Show the first lines. -n 5 shows five', run: (a, w, s) => { const { flags, rest } = options(a, 'n'); const { texts, errors } = read('head', w, rest, s); return join(texts.map(([, t]) => lines(t).slice(0, Number(flags.get('n') ?? 10)).join('\n')), errors); } },
  tail: { help: 'Show the last lines. -n 5 shows five', run: (a, w, s) => { const { flags, rest } = options(a, 'n'); const { texts, errors } = read('tail', w, rest, s); const n = Number(flags.get('n') ?? 10); return join(texts.map(([, t]) => (n ? lines(t).slice(-n).join('\n') : '')), errors); } },
  grep: {
    help: 'Show lines that match. -i ignores case, -v flips it, -c counts, -r searches folders',
    run: (args, w, stdin) => {
      const { flags, rest, has } = options(args);
      const wrong = strange('grep', flags, 'ivcnrElo');
      if (wrong) return wrong;
      const [text, ...given] = rest;
      if (text === undefined) return bad('Usage: grep PATTERN FILE', 2);
      const re = pattern(has('E') ? text : text.replace(/([+?(){}|])/g, '\\$1'), has('i') ? 'i' : '');
      if (!re) return bad(`grep: cannot read the pattern ${text}`, 2);
      let paths = given;
      if (has('r')) {
        paths = [];
        const walk = (p: string) => { const f = lookup(w, p); if ('error' in f) return; if (f.node.type === 'file') paths.push(p); else if (can(w, f.node, 4)) for (const n of Object.keys(f.node.children)) walk(`${p.replace(/\/$/, '')}/${n}`); };
        for (const p of given.length ? given : ['.']) walk(p);
      }
      const { texts, errors } = read('grep', w, paths, stdin);
      let hits = 0;
      const out = texts.flatMap(([p, t]) => {
        const tag = texts.length > 1 || has('r') ? `${p}:` : '';
        const found = lines(t).map((l, i) => [i + 1, l] as const).filter(([, l]) => re.test(l) !== has('v'));
        hits += found.length;
        if (has('l')) return found.length ? [p] : [];
        if (has('c')) return [`${tag}${found.length}`];
        return found.map(([n, l]) => `${tag}${has('n') ? `${n}:` : ''}${has('o') ? (re.exec(l)?.[0] ?? '') : l}`);
      });
      return { out: [...errors, ...out].join('\n'), code: errors.length ? 2 : hits ? 0 : 1 };
    },
  },
  find: {
    help: 'Find files by name, owner, type, or permission: find / -name "*.log"',
    run: (args, w) => {
      const start = args[0] && !args[0].startsWith('-') ? args[0] : '.';
      const tests: ((n: FsNode, name: string) => boolean)[] = [];
      for (let i = start === args[0] ? 1 : 0; i < args.length; i += 2) {
        const [k, v] = [args[i], args[i + 1]];
        if (v === undefined) return bad(`find: ${k} needs a value`);
        if (k === '-name' || k === '-iname') { const re = new RegExp(`^${v.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, k === '-iname' ? 'i' : ''); tests.push((_, n) => re.test(n)); }
        else if (k === '-type') tests.push((n) => (v === 'f' ? n.type === 'file' : n.type === 'dir'));
        else if (k === '-user') tests.push((n) => n.owner === v);
        else if (k === '-perm') { const want = parseInt(v.replace(/^[-/]/, ''), 8); tests.push((n) => (v.startsWith('-') ? (n.mode & want) === want : n.mode === want)); }
        else return bad(`find: this practice shell does not know ${k}`);
      }
      const out: string[] = [];
      const errors: string[] = [];
      const walk = (p: string, name: string) => {
        const f = lookup(w, p);
        if ('error' in f) return void errors.push(`find: '${p}': ${f.error}`);
        if (tests.every((t) => t(f.node, name))) out.push(p);
        if (f.node.type !== 'dir') return;
        if (!can(w, f.node, 4)) return void errors.push(`find: '${p}': Permission denied`);
        for (const n of Object.keys(f.node.children).sort()) walk(`${p.replace(/\/$/, '')}/${n}`, n);
      };
      walk(start, start.split('/').pop() || start);
      return join(out, errors);
    },
  },
  wc: { help: 'Count lines, words, and characters. -l counts only lines', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('wc', w, rest, s); return join(texts.map(([p, t]) => { const all: [string, number][] = [['l', (t.match(/\n/g) ?? []).length + (t && !t.endsWith('\n') ? 1 : 0)], ['w', t.split(/\s+/).filter(Boolean).length], ['c', t.length]]; const pick = all.filter(([k]) => !has('l', 'w', 'c') || has(k)); return `${pick.map(([, n]) => n).join(' ')}${p ? ` ${p}` : ''}`; }), errors); } },
  sort: { help: 'Sort lines. -n by number, -r backwards', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('sort', w, rest, s); const all = texts.flatMap(([, t]) => lines(t)).sort((x, y) => (has('n') ? (parseFloat(x) || 0) - (parseFloat(y) || 0) : 0) || (x < y ? -1 : x > y ? 1 : 0)); if (has('r')) all.reverse(); return join(has('u') ? [...new Set(all)] : all, errors); } },
  uniq: { help: 'Merge repeated lines that touch. -c counts them', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('uniq', w, rest, s); const out: [string, number][] = []; for (const l of texts.flatMap(([, t]) => lines(t))) { const last = out.at(-1); if (last && last[0] === l) last[1]++; else out.push([l, 1]); } return join(out.map(([l, n]) => (has('c') ? `${String(n).padStart(7)} ${l}` : l)), errors); } },
  cut: { help: 'Keep one part of each line: cut -d" " -f1', run: (a, w, s) => { const { flags, rest } = options(a, 'df'); const { texts, errors } = read('cut', w, rest, s); const want = (flags.get('f') ?? '').split(',').flatMap((x) => { const [lo, hi] = x.split('-').map(Number); return hi ? Array.from({ length: hi - lo! + 1 }, (_, i) => lo! + i) : [lo!]; }); if (!want[0]) return bad('cut: say which part to keep, such as -f1'); const d = flags.get('d') || '\t'; return join(texts.flatMap(([, t]) => lines(t)).map((l) => (l.includes(d) ? want.map((n) => l.split(d)[n - 1] ?? '').filter(Boolean).join(d) : l)), errors); } },
  touch: { help: 'Create an empty file', run: ([p], w) => write(w, p, (old) => old ?? '', 'touch') },
  mkdir: { help: 'Create a folder', run: (a, w) => { const p = a.find((x) => !x.startsWith('-')); if (!p) return bad('mkdir: missing operand'); const at = parent(w, p); if ('error' in at) return bad(`mkdir: cannot create directory '${p}': ${at.error}`); if (at.dir.children[at.name]) return a.includes('-p') ? ok() : bad(`mkdir: cannot create directory '${p}': File exists`); if (!can(w, at.dir, 2)) return bad(`mkdir: cannot create directory '${p}': Permission denied`); at.dir.children[at.name] = dir({}, { owner: w.user, group: w.groups[0]!, time: clock(w) }); return ok(); } },
  rm: { help: 'Delete a file. -r deletes a folder. There is no undo', run: (args, w) => { const { rest, has } = options(args); if (!rest.length) return bad('rm: missing operand'); for (const p of rest) { const f = lookup(w, p); if ('error' in f) { if (has('f')) continue; return bad(`rm: cannot remove '${p}': ${f.error}`); } if (f.node.type === 'dir' && !has('r')) return bad(`rm: cannot remove '${p}': Is a directory`); const at = parent(w, p); if ('error' in at || !can(w, at.dir, 2)) return bad(`rm: cannot remove '${p}': Permission denied`); delete at.dir.children[at.name]; } return ok(); } },
  cp: { help: 'Copy a file', run: ([a, b], w) => { if (!a || !b) return bad('cp: say what to copy and where to'); const { texts, errors } = read('cp', w, [a], null); if (errors.length) return bad(errors[0]!); const f = lookup(w, b); return write(w, 'node' in f && f.node.type === 'dir' ? `${b}/${a.split('/').pop()}` : b, () => texts[0]![1], 'cp'); } },
  mv: { help: 'Move or rename a file', run: ([a, b], w) => { if (!a || !b) return bad('mv: say what to move and where to'); const from = parent(w, a); if ('error' in from || !from.dir.children[from.name]) return bad(`mv: cannot stat '${a}': No such file or directory`); const f = lookup(w, b); const to = parent(w, 'node' in f && f.node.type === 'dir' ? `${b}/${from.name}` : b); if ('error' in to) return bad(`mv: cannot move '${a}': ${to.error}`); if (!can(w, from.dir, 2) || !can(w, to.dir, 2)) return bad(`mv: cannot move '${a}': Permission denied`); const node = from.dir.children[from.name]!; delete from.dir.children[from.name]; to.dir.children[to.name] = node; return ok(); } },
  chmod: {
    help: 'Change permissions: chmod 640 file, or chmod o-r file',
    run: ([spec, ...paths], w) => {
      if (!spec || !paths.length) return bad('chmod: say the new permission and the file, such as chmod 640 notes.txt');
      for (const p of paths) {
        const f = lookup(w, p);
        if ('error' in f) return bad(`chmod: cannot access '${p}': ${f.error}`);
        if (w.user !== 'root' && f.node.owner !== w.user) return bad(`chmod: changing permissions of '${p}': Operation not permitted`);
        const mode = newMode(f.node.mode, spec);
        if (mode === null) return bad(`chmod: invalid mode: '${spec}'`);
        f.node.mode = mode;
      }
      return ok();
    },
  },
  stat: { help: 'Show details of one file', run: ([p], w) => { if (!p) return bad('stat: missing operand'); const f = lookup(w, p); if ('error' in f) return bad(`stat: cannot stat '${p}': ${f.error}`); return ok(`  File: ${p}\n  Size: ${sizeOf(f.node)}\nAccess: (${(f.node.mode & 0o7777).toString(8).padStart(4, '0')}/${modeText(f.node)})  Owner: ${f.node.owner}  Group: ${f.node.group}\nModify: ${f.node.time}`); } },
  file: { help: 'Guess what kind of file something is', run: ([p], w) => { if (!p) return bad('file: missing operand'); const f = lookup(w, p); if ('error' in f) return bad(`${p}: cannot open (${f.error})`); if (f.node.type === 'dir') return ok(`${p}: directory`); const c = f.node.content; return ok(`${p}: ${c.startsWith('\u007fELF') ? 'ELF 64-bit LSB executable, x86-64' : c.startsWith('#!') ? `${c.split('\n')[0]!.slice(2).split('/').pop()} script, ASCII text executable` : c.startsWith('PK') ? 'Zip archive data' : c.startsWith('%PDF') ? 'PDF document' : c === '' ? 'empty' : 'ASCII text'}`); } },
  sha256sum: { help: "Show a file's SHA-256 fingerprint", run: (a, w, s) => { const { texts, errors } = read('sha256sum', w, a, s); return join(texts.map(([p, t]) => `${sha256(t)}  ${p || '-'}`), errors); } },
  base64: { help: 'Encode text as Base64. -d decodes it', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('base64', w, rest, s); try { return join(texts.map(([, t]) => (has('d') ? atob(t.trim()) : btoa(t))), errors); } catch { return bad('base64: invalid input'); } } },
  ps: {
    help: 'List running programs. "ps aux" shows them all',
    run: (a, w) => {
      const all = a.join('').replace('-', '');
      const mine = w.procs.filter((p) => /[aeA]/.test(all) || p.user === w.user);
      if (all.includes('f')) return ok(['UID          PID    PPID  STIME  CMD', ...mine.map((p) => `${p.user.padEnd(9)} ${String(p.pid).padStart(6)}  ${String(p.ppid).padStart(6)}  ${p.start.padEnd(5)}  ${p.command}`)].join('\n'));
      return ok(['USER         PID  %CPU  %MEM  START  COMMAND', ...mine.map((p) => `${p.user.padEnd(9)} ${String(p.pid).padStart(6)} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(5)}  ${p.start.padEnd(5)}  ${p.command}`)].join('\n'));
    },
  },
  kill: { help: 'Stop a running program by its PID', run: (a, w) => { const pid = Number(a.find((x) => /^\d+$/.test(x))); const p = w.procs.find((x) => x.pid === pid); if (!pid) return bad('kill: usage: kill PID'); if (!p) return bad(`kill: (${pid}) - No such process`); if (w.user !== 'root' && p.user !== w.user) return bad(`kill: (${pid}) - Operation not permitted`); w.procs = w.procs.filter((x) => x.pid !== pid); return ok(); } },
  sudo: { help: 'Run one command as the administrator', run: (a, w, s) => { if (!a.length) return bad('usage: sudo COMMAND'); if (!w.sudo) return bad(`${w.user} is not in the sudoers file.`); const { user, uid, groups } = w; Object.assign(w, { user: 'root', uid: 0, groups: ['root'] }); try { return one(a, w, s); } finally { Object.assign(w, { user, uid, groups }); } } },
  ip: {
    help: 'Show network settings: ip addr, ip route, ip neigh',
    run: ([what = 'addr'], w) => {
      if ('address'.startsWith(what)) return ok(['1: lo: <LOOPBACK,UP>', '    inet 127.0.0.1/8 scope host lo', ...w.interfaces.flatMap((n, i) => [`${i + 2}: ${n.name}: <BROADCAST,MULTICAST,UP>`, `    link/ether ${n.mac} brd ff:ff:ff:ff:ff:ff`, `    inet ${n.ip}/${n.prefix} scope global ${n.name}`, ...(n.ipv6 ? [`    inet6 ${n.ipv6} scope link`] : [])])].join('\n'));
      if ('route'.startsWith(what)) return ok([`default via ${w.gateway} dev ${w.interfaces[0]!.name}`, ...w.interfaces.map((n) => `${toIp(Math.floor(toInt(n.ip)! / 2 ** (32 - n.prefix)) * 2 ** (32 - n.prefix))}/${n.prefix} dev ${n.name} src ${n.ip}`)].join('\n'));
      if ('neighbour'.startsWith(what) || what === 'neigh') return ok(w.neighbours.map((n) => `${n.ip} dev ${w.interfaces[0]!.name} lladdr ${n.mac} REACHABLE`).join('\n'));
      return bad(`Object "${what}" is unknown. Try ip addr, ip route, or ip neigh.`);
    },
  },
  ping: {
    help: 'Check that another computer answers',
    run: (a, w) => {
      const { flags, rest } = options(a, 'c');
      const name = rest[0];
      if (!name) return bad('ping: usage: ping HOST');
      const h = reach(w, name);
      if (!h) return bad(toInt(name) === null ? `ping: ${name}: Name or service not known` : `From ${w.interfaces[0]!.ip} icmp_seq=1 Destination Host Unreachable`, 2);
      const n = Math.min(10, Number(flags.get('c')) || 4);
      if (h.silent) return bad(`PING ${name} (${h.ip}) 56(84) bytes of data.\n\n--- ${name} ping statistics ---\n${n} packets transmitted, 0 received, 100% packet loss`);
      const times = Array.from({ length: n }, (_, i) => (h.ms * (1 + ((i * 7) % 5) / 40)).toFixed(1));
      return ok([`PING ${name} (${h.ip}) 56(84) bytes of data.`, ...times.map((t, i) => `64 bytes from ${h.ip}: icmp_seq=${i + 1} ttl=${h.ttl} time=${t} ms`), '', `--- ${name} ping statistics ---`, `${n} packets transmitted, ${n} received, 0% packet loss`].join('\n'));
    },
  },
  traceroute: { help: 'Show every router on the way to a destination', run: ([name], w) => { if (!name) return bad('Usage: traceroute HOST'); const h = reach(w, name); if (!h) return bad(`${name}: Name or service not known`, 2); return ok([`traceroute to ${name} (${h.ip}), 30 hops max`, ...h.route.map(([ip, label, ms], i) => (ip === '*' ? `${String(i + 1).padStart(2)}  * * *` : `${String(i + 1).padStart(2)}  ${label ? `${label} (${ip})` : ip}  ${ms.toFixed(1)} ms`))].join('\n')); } },
  dig: {
    help: 'Ask DNS a question: dig lanternfish.example MX',
    run: (a, w) => {
      const words = a.filter((x) => !x.startsWith('@') && !x.startsWith('+') && x !== '-x');
      const types = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME', 'PTR', 'SOA'];
      const type = words.find((x) => types.includes(x.toUpperCase()))?.toUpperCase() ?? (a.includes('-x') ? 'PTR' : 'A');
      let name = words.find((x) => !types.includes(x.toUpperCase()))?.toLowerCase().replace(/\.$/, '');
      if (!name) return bad('dig: give me a name to look up');
      if (a.includes('-x')) name = `${name.split('.').reverse().join('.')}.in-addr.arpa`;
      const known = w.dns.records.filter((r) => r.name === name);
      const alias = known.find((r) => r.type === 'CNAME');
      const found = [...known.filter((r) => r.type === type), ...(alias && type !== 'CNAME' ? [alias, ...w.dns.records.filter((r) => r.name === alias.value && r.type === type)] : [])];
      if (a.includes('+short')) return ok(found.map((r) => r.value).join('\n'));
      return ok([`;; ->>HEADER<<- opcode: QUERY, status: ${known.length || w.dns.records.some((r) => r.name.endsWith(`.${name}`)) ? 'NOERROR' : 'NXDOMAIN'}`, `;; QUESTION SECTION:\n;${name}.\t\tIN\t${type}`, '', ...(found.length ? [';; ANSWER SECTION:', ...found.map((r) => `${r.name}.\t${r.ttl}\tIN\t${r.type}\t${r.value}`), ''] : []), `;; SERVER: ${a.find((x) => x.startsWith('@'))?.slice(1) ?? w.dns.server}#53`].join('\n'));
    },
  },
  ss: { help: 'List network connections. -tulpn shows listening services', run: (a, w) => { const { has } = options(a); const list = w.sockets.filter((s) => (has('l') ? s.state === 'LISTEN' || s.state === 'UNCONN' : has('a') || s.state === 'ESTAB') && ((!has('t') && !has('u')) || (has('t') && s.proto === 'tcp') || (has('u') && s.proto === 'udp'))); return ok(['Netid  State   Local Address:Port      Peer Address:Port       Process', ...list.map((s) => `${s.proto.padEnd(6)} ${s.state.padEnd(7)} ${s.local.padEnd(23)} ${s.peer.padEnd(23)} ${has('p') ? s.process : ''}`.trimEnd())].join('\n')); } },
};

const clock = (w: World) => { const [, mon, day, time] = w.date.split(/\s+/); return `${mon} ${day!.padStart(2)} ${time!.slice(0, 5)}`; };
const reach = (w: World, name: string) => w.hosts[name.toLowerCase()] ?? Object.values(w.hosts).find((h) => h.ip === name);

function write(w: World, path: string | undefined, content: (old: string | null) => string, cmd: string): Result {
  if (!path) return bad(`${cmd}: missing file name`);
  const at = parent(w, path);
  if ('error' in at) return bad(`${cmd}: ${path}: ${at.error}`);
  const old = at.dir.children[at.name];
  if (old?.type === 'dir') return bad(`${cmd}: ${path}: Is a directory`);
  if (old ? !can(w, old, 2) : !can(w, at.dir, 2)) return bad(`${cmd}: ${path}: Permission denied`);
  if (old) Object.assign(old, { content: content(old.content), time: clock(w) });
  else at.dir.children[at.name] = file(content(null), { owner: w.user, group: w.groups[0]!, time: clock(w) });
  return ok();
}

function one(argv: string[], w: World, stdin: string | null): Result {
  const [name = '', ...args] = argv;
  const cmd = Object.hasOwn(commands, name) ? commands[name] : undefined;
  if (cmd) return cmd.run(args, w, stdin);
  if (name.includes('/')) { const f = lookup(w, name); if ('error' in f) return bad(`${name}: ${f.error}`, 127); if (!can(w, f.node, 1)) return bad(`${name}: Permission denied`, 126); return bad(`${name}: this practice shell does not run programs from files`, 126); }
  return bad(`${name}: command not found. Type help to see what works here.`, 127);
}

/** Splits a line into words and symbols, keeping quoted text together. */
export function split(line: string, w: World): { word: string; quoted: boolean }[] {
  const out: { word: string; quoted: boolean }[] = [];
  let word = '', quoted = false, open = '', any = false;
  const push = () => { if (any) out.push({ word, quoted }); word = ''; quoted = false; any = false; };
  for (let i = 0; i < line.length; i++) {
    const c = line[i]!;
    if (open) {
      if (c === open) open = '';
      else if (c === '$' && open === '"') { const m = /^\$(\w+)/.exec(line.slice(i)); if (m) { word += env(w, m[1]!); i += m[1]!.length; } else word += c; }
      else word += c;
    } else if (c === '"' || c === "'") { open = c; quoted = true; any = true; }
    else if (c === '\\' && i + 1 < line.length) { word += line[++i]; any = true; }
    else if (/\s/.test(c)) push();
    else if (c === '#' && !any) break;
    else if (c === '|' || c === ';' || c === '>' || c === '&') { push(); const two = line.slice(i, i + 2); const op = ['&&', '||', '>>'].includes(two) ? two : c; out.push({ word: `\u0000${op}`, quoted: false }); i += op.length - 1; }
    else if (c === '$') { const m = /^\$(\w+)/.exec(line.slice(i)); if (m) { word += env(w, m[1]!); i += m[1]!.length; } else word += c; any = true; }
    else { word += c; any = true; }
  }
  if (open) throw new Error(`A ${open === '"' ? 'double' : 'single'} quote is not closed.`);
  push();
  return out;
}
const env = (w: World, name: string) => ({ HOME: w.home, USER: w.user, PWD: w.cwd, HOSTNAME: w.host })[name] ?? '';

function expand(word: string, w: World): string[] {
  if (!/[*?]/.test(word)) return [word];
  const at = word.lastIndexOf('/');
  const folder = at >= 0 ? word.slice(0, at) || '/' : '.';
  const f = lookup(w, folder);
  if ('error' in f || f.node.type !== 'dir') return [word];
  const re = new RegExp(`^${word.slice(at + 1).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`);
  const hits = Object.keys(f.node.children).filter((n) => re.test(n) && !n.startsWith('.')).sort();
  return hits.length ? hits.map((n) => (at >= 0 ? `${word.slice(0, at)}/${n}` : n)) : [word];
}

/** Runs one line. The world changes in place, exactly like a real machine would. */
export function runLine(line: string, w: World): Run {
  const text = line.trim();
  if (text) w.history.push(text);
  const done = (r: Result, argv: string[]): Run => ({ ...r, line: text, argv, world: w });
  let words;
  try { words = split(text, w); } catch (e) { return done(bad((e as Error).message, 2), []); }
  if (!words.length) return done(ok(), []);
  const outputs: string[] = [];
  let last: Result = ok();
  let first: string[] = [];
  let argv: string[] = [];
  let stdin: string | null = null;
  let skip = false;
  let target: { path: string; more: boolean } | null = null;
  const flush = (piped: boolean): Result | null => {
    if (!argv.length) return bad('A command is missing next to one of the symbols.', 2);
    if (!first.length) first = argv;
    if (skip) { argv = []; target = null; return null; }
    last = one(argv, w, stdin);
    argv = [];
    stdin = piped ? last.out + (last.out ? '\n' : '') : null;
    if (target) { const t = target; const old = last; last = write(w, t.path, (o) => (t.more ? (o ?? '') : '') + old.out + (old.out ? '\n' : ''), 'bash'); target = null; }
    if (!piped && last.out) outputs.push(last.out);
    return null;
  };
  for (let i = 0; i < words.length; i++) {
    const { word, quoted } = words[i]!;
    if (!word.startsWith('\u0000')) { argv.push(...(quoted ? [word] : expand(word === '~' || word.startsWith('~/') ? w.home + word.slice(1) : word, w))); continue; }
    const op = word.slice(1);
    if (op === '>' || op === '>>') { const next = words[++i]; if (!next || next.word.startsWith('\u0000')) return done(bad('Write a file name after >.', 2), first); target = { path: next.word, more: op === '>>' }; continue; }
    const problem = flush(op === '|');
    if (problem) return done(problem, first);
    if (op === '&&') skip = last.code !== 0;
    else if (op === '||') skip = last.code === 0;
    else if (op === ';' || op === '&') skip = false;
  }
  if (argv.length || target) { const problem = flush(false); if (problem) return done(problem, first); }
  return done({ out: outputs.join('\n'), code: last.code, ...(last.clear ? { clear: true } : {}) }, first);
}
