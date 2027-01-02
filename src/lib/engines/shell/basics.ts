import { sha256 } from '../sha256.ts';
import { toInt, toIp } from '../subnet.ts';
import { bad, clock, clockDate, fileDate, join, lines, longLine, ok, options, pattern, reach, read, strange, toRegex, unescape, write } from './common.ts';
import { can, dir, lookup, modeText, newMode, parent, resolve, sizeOf } from './fs.ts';
import type { Cmd, FsNode, Socket, World } from './types.ts';

/** Without sudo, Linux shows the program behind a port only if it is yours. */
const ownerOf = (w: World, s: Socket) => {
  const pid = Number(/pid=(\d+)/.exec(s.process)?.[1]);
  const proc = w.procs.find((p) => p.pid === pid);
  return w.user === 'root' || !proc || proc.user === w.user ? s.process : '';
};

/** sha256sum -c: calculates every file in the list again and compares. Names count from the folder you are in. */
function checkSums(w: World, lists: [string, string][], errors: string[], quiet: boolean) {
  const out: string[] = [];
  const said = [...errors];
  let failed = errors.length > 0;
  for (const [name, text] of lists) {
    let [odd, unread, wrong, good] = [0, 0, 0, 0];
    for (const line of lines(text)) {
      const m = /^([0-9a-f]{64}) [ *](.+)$/i.exec(line);
      if (!m) { odd++; continue; }
      const f = read('sha256sum', w, [m[2]!], null);
      if (!f.texts.length) { said.push(...f.errors); out.push(`${m[2]}: FAILED open or read`); unread++; continue; }
      const same = sha256(f.texts[0]![1]) === m[1]!.toLowerCase();
      if (same) good++; else wrong++;
      if (!same || !quiet) out.push(`${m[2]}: ${same ? 'OK' : 'FAILED'}`);
    }
    const warn = (n: number, one: string, many: string) => { if (n) said.push(`sha256sum: WARNING: ${n} ${n === 1 ? one : many}`); };
    if (good + wrong + unread === 0) { said.push(`sha256sum: ${name || 'standard input'}: no properly formatted checksum lines found`); failed = true; continue; }
    warn(odd, 'line is improperly formatted', 'lines are improperly formatted');
    warn(unread, 'listed file could not be read', 'listed files could not be read');
    warn(wrong, 'computed checksum did NOT match', 'computed checksums did NOT match');
    if (wrong || unread) failed = true;
  }
  return { out: out.join('\n'), ...(said.length ? { late: said.join('\n') } : {}), code: failed ? 1 : 0 };
}

export const basics: Record<string, Cmd> = {
  pwd: { group: 'files', help: 'Show the folder you are in', run: (_, w) => ok(w.cwd) },
  whoami: { group: 'users', help: 'Show your username', run: (_, w) => ok(w.user) },
  hostname: { group: 'system', help: "Show this computer's name", run: (_, w) => ok(w.host) },
  uname: { group: 'system', help: 'Show the kernel. Add -a for everything', run: (a, w) => ok(a.includes('-a') ? w.system : a.includes('-r') ? w.system.split(' ')[2]! : 'Linux') },
  date: { group: 'system', help: 'Show the date and time. +%F gives 2027-01-22', run: ([f], w) => { if (!f?.startsWith('+')) return ok(w.date); const d = clockDate(w); const two = (n: number) => String(n).padStart(2, '0'); const parts: Record<string, string> = { Y: String(d.getUTCFullYear()), m: two(d.getUTCMonth() + 1), d: two(d.getUTCDate()), H: two(d.getUTCHours()), M: two(d.getUTCMinutes()), S: two(d.getUTCSeconds()), a: w.date.slice(0, 3), b: w.date.slice(4, 7), e: String(d.getUTCDate()).padStart(2) }; parts.F = `${parts.Y}-${parts.m}-${parts.d}`; parts.T = `${parts.H}:${parts.M}:${parts.S}`; return ok(f.slice(1).replace(/%([A-Za-z])/g, (all, k: string) => parts[k] ?? all)); } },
  echo: { group: 'text', help: 'Print text', run: (a) => { const flags = /^-[neE]+$/.test(a[0] ?? '') ? a[0]! : ''; const text = (flags ? a.slice(1) : a).join(' '); return { out: flags.includes('e') ? unescape(text) : text, code: 0, ...(flags.includes('n') ? { bare: true } : { blank: true }) }; } },
  clear: { group: 'system', help: 'Clear the screen', run: () => ({ out: '', code: 0, clear: true }) },
  history: { group: 'system', help: 'Show the commands you have typed', run: (_, w) => ok(w.history.map((h, i) => `${String(i + 1).padStart(5)}  ${h}`).join('\n')) },
  cd: {
    group: 'files', help: 'Move to another folder. "cd .." goes up',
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
    group: 'files', help: 'List files. -l shows details, -a shows hidden files',
    run: (args, w) => {
      const { flags, rest, has } = options(args);
      const wrong = strange('ls', flags, 'lahdt1rS');
      if (wrong) return wrong;
      const out: string[] = [];
      const errors: string[] = [];
      for (const p of rest.length ? rest : ['.']) {
        const f = lookup(w, p);
        if ('error' in f) { errors.push(`ls: cannot access '${p}': ${f.error}`); continue; }
        if (f.node.type === 'file' || has('d')) { out.push(has('l') ? longLine(f.node, p, has('h')) : p); continue; }
        if (!can(w, f.node, 4)) { errors.push(`ls: cannot open directory '${p}': Permission denied`); continue; }
        const names = Object.entries(f.node.children).filter(([n]) => has('a') || !n.startsWith('.')).sort(([a, x], [b, y]) => (has('t') ? fileDate(w, y).getTime() - fileDate(w, x).getTime() : has('S') ? sizeOf(y) - sizeOf(x) : 0) || a.replace(/^\./, '').localeCompare(b.replace(/^\./, '')));
        if (has('r')) names.reverse();
        if (rest.length > 1) out.push(`${p}:`);
        if (has('l')) {
          if (has('a')) out.push(longLine(f.node, '.', has('h')));
          out.push(...names.map(([n, x]) => longLine(x, n, has('h'))));
        } else if (names.length) out.push(names.map(([n, x]) => (x.type === 'dir' ? `${n}/` : n)).join(has('1') ? '\n' : '  '));
      }
      return { ...join(out, errors), code: errors.length ? 2 : 0 };
    },
  },
  cat: { group: 'files', help: 'Show a whole file', run: (a, w, s) => { const { texts, errors } = read('cat', w, a.filter((x) => x !== '-n'), s); return join(texts.map(([, t]) => (a.includes('-n') ? lines(t).map((l, i) => `${String(i + 1).padStart(6)}  ${l}`).join('\n') : t.replace(/\n$/, ''))), errors); } },
  head: { group: 'files', help: 'Show the first lines. -n 5 shows five', run: (a, w, s) => { const { flags, rest } = options(a, 'n'); const { texts, errors } = read('head', w, rest, s); return join(texts.map(([, t]) => lines(t).slice(0, Number(flags.get('n') ?? 10)).join('\n')), errors); } },
  tail: { group: 'files', help: 'Show the last lines. -n 5 shows five', run: (a, w, s) => { const { flags, rest } = options(a, 'n'); const { texts, errors } = read('tail', w, rest, s); const given = flags.get('n') ?? '10'; const n = Number(given); return join(texts.map(([, t]) => (given.startsWith('+') ? lines(t).slice(n - 1) : n ? lines(t).slice(-n) : []).join('\n')), errors); } },
  grep: {
    group: 'text', help: 'Show lines that match. -i ignores case, -v flips it, -c counts, -r searches folders, -E allows a|b',
    run: (args, w, stdin) => {
      const { flags, rest, has } = options(args, 'eABCm');
      const wrong = strange('grep', flags, 'ivcnrRElowhqFeABCsm');
      if (wrong) return wrong;
      const text = flags.get('e') ?? rest.shift();
      if (text === undefined) return bad('Usage: grep PATTERN FILE', 2);
      const plain = has('F') ? text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : null;
      const base = plain ? pattern(plain, '') : toRegex(text, has('E'));
      if (!base) return bad(`grep: cannot read the pattern ${text}`, 2);
      const re = new RegExp(has('w') ? `\\b(?:${base.source})\\b` : base.source, has('i') ? 'gi' : 'g');
      const test = (l: string) => { re.lastIndex = 0; return re.test(l) !== has('v'); };
      let paths = rest;
      const deep = has('r', 'R');
      const refused: string[] = [];
      if (deep) {
        paths = [];
        const walk = (p: string) => { const f = lookup(w, p); if ('error' in f) return; if (f.node.type === 'file') paths.push(p); else if (can(w, f.node, 4)) for (const n of Object.keys(f.node.children)) walk(`${p.replace(/\/$/, '')}/${n}`); else refused.push(`grep: ${p}: Permission denied`); };
        for (const p of rest.length ? rest : ['.']) walk(p);
        if (!paths.length) return { out: '', code: 1, ...(refused.length ? { err: refused.join('\n') } : {}) };
      }
      const { texts, errors } = read('grep', w, paths, stdin);
      let hits = 0;
      const [after, before] = [Number(flags.get('A') ?? flags.get('C') ?? 0), Number(flags.get('B') ?? flags.get('C') ?? 0)];
      const out = texts.flatMap(([p, t]) => {
        const tag = (texts.length > 1 || deep) && !has('h') ? `${p}:` : '';
        const all = lines(t);
        const found = all.map((l, i) => [i, l] as const).filter(([, l]) => test(l)).slice(0, Number(flags.get('m') ?? Infinity));
        hits += found.length;
        if (has('l')) return found.length ? [p] : [];
        if (has('c')) return [`${tag}${found.length}`];
        if (has('o')) return found.flatMap(([, l]) => (l.match(re) ?? []).map((m) => tag + m));
        const keep = after || before ? [...new Set(found.flatMap(([i]) => Array.from({ length: before + after + 1 }, (_, k) => i - before + k)))].filter((i) => i >= 0 && i < all.length).sort((x, y) => x - y) : found.map(([i]) => i);
        return keep.map((i) => `${tag}${has('n') ? `${i + 1}:` : ''}${all[i]}`);
      });
      const err = has('s') ? [] : [...refused, ...errors];
      return { out: has('q') ? '' : out.join('\n'), ...(err.length ? { err: err.join('\n') } : {}), code: errors.length ? 2 : hits ? 0 : 1 };
    },
  },
  find: {
    group: 'files', help: 'Find files by name, owner, type, age, size, or permission: find / -name "*.log"',
    run: (args, w) => {
      const first = args.findIndex((a) => a.startsWith('-'));
      const starts = first === 0 || !args.length ? ['.'] : args.slice(0, first < 0 ? undefined : first);
      const tests: ((n: FsNode, name: string) => boolean)[] = [];
      let deepest = Infinity;
      for (let i = first < 0 ? args.length : first; i < args.length; i += 2) {
        const [k, v] = [args[i], args[i + 1]];
        if (v === undefined) return bad(`find: ${k} needs a value`);
        if (k === '-name' || k === '-iname') { const re = new RegExp(`^${v.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.')}$`, k === '-iname' ? 'i' : ''); tests.push((_, n) => re.test(n)); }
        else if (k === '-type') tests.push((n) => (v === 'f' ? n.type === 'file' : n.type === 'dir'));
        else if (k === '-user') tests.push((n) => n.owner === v);
        else if (k === '-group') tests.push((n) => n.group === v);
        else if (k === '-maxdepth') deepest = Number(v);
        else if (k === '-size') { const m = /^([+-]?)(\d+)([ckMG]?)$/.exec(v); if (!m) return bad(`find: invalid -size ${v}`); const want = Number(m[2]) * { c: 1, k: 1024, M: 1048576, G: 1073741824, '': 512 }[m[3] as 'c']; tests.push((n) => (m[1] === '+' ? sizeOf(n) > want : m[1] === '-' ? sizeOf(n) < want : sizeOf(n) === want)); }
        else if (k === '-mtime' || k === '-mmin') { const unit = k === '-mtime' ? 86_400_000 : 60_000; const n = Math.abs(Number(v)); tests.push((x) => { const age = (clockDate(w).getTime() - fileDate(w, x).getTime()) / unit; return v.startsWith('-') ? age < n : v.startsWith('+') ? age > n : Math.floor(age) === n; }); }
        else if (k === '-newermt') { const from = Date.parse(`${v.replace(' ', 'T')}${v.includes(':') ? '' : 'T00:00'}Z`); if (Number.isNaN(from)) return bad(`find: I cannot read the date ${v}`); tests.push((x) => fileDate(w, x).getTime() > from); }
        else if (k === '-perm') { const want = parseInt(v.replace(/^[-/]/, ''), 8); tests.push((n) => (v.startsWith('-') ? (n.mode & want) === want : n.mode === want)); }
        else return bad(`find: this practice shell does not know ${k}`);
      }
      const out: string[] = [];
      const errors: string[] = [];
      const walk = (p: string, name: string, depth: number) => {
        const f = lookup(w, p);
        if ('error' in f) return void errors.push(`find: '${p}': ${f.error}`);
        if (tests.every((t) => t(f.node, name))) out.push(p);
        if (f.node.type !== 'dir' || depth >= deepest) return;
        if (!can(w, f.node, 4)) return void errors.push(`find: '${p}': Permission denied`);
        for (const n of Object.keys(f.node.children).sort()) walk(`${p.replace(/\/$/, '')}/${n}`, n, depth + 1);
      };
      for (const start of starts) walk(start, start.split('/').pop() || start, 0);
      return join(out, errors);
    },
  },
  wc: { group: 'text', help: 'Count lines, words, and characters. -l counts only lines', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('wc', w, rest, s); return join(texts.map(([p, t]) => { const all: [string, number][] = [['l', (t.match(/\n/g) ?? []).length + (t && !t.endsWith('\n') ? 1 : 0)], ['w', t.split(/\s+/).filter(Boolean).length], ['c', t.length]]; const pick = all.filter(([k]) => !has('l', 'w', 'c') || has(k)); return `${pick.map(([, n]) => n).join(' ')}${p ? ` ${p}` : ''}`; }), errors); } },
  sort: {
    group: 'text', help: 'Sort lines. -n by number, -r backwards, -k2 by the second part, -u without repeats',
    run: (a, w, s) => {
      const { flags, rest, has } = options(a, 'kt');
      const { texts, errors } = read('sort', w, rest, s);
      const spec = /^(\d+)(?:,\d+)?([nr]*)$/.exec(flags.get('k') ?? '');
      const [num, back] = [has('n') || Boolean(spec?.[2]?.includes('n')), has('r') || Boolean(spec?.[2]?.includes('r'))];
      const key = (l: string) => (spec ? (flags.get('t') ? l.split(flags.get('t')!) : l.trim().split(/\s+/)).slice(Number(spec[1]) - 1).join(' ') : l);
      const plain = (x: string, y: string) => (x < y ? -1 : x > y ? 1 : 0);
      const order = (x: string, y: string) => (num ? (parseFloat(key(x)) || 0) - (parseFloat(key(y)) || 0) : plain(key(x), key(y))) || plain(x, y);
      const all = texts.flatMap(([, t]) => lines(t)).sort((x, y) => (back ? order(y, x) : order(x, y)));
      return join(has('u') ? [...new Set(all)] : all, errors);
    },
  },
  uniq: { group: 'text', help: 'Merge repeated lines that touch. -c counts them', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('uniq', w, rest, s); const out: [string, number][] = []; for (const l of texts.flatMap(([, t]) => lines(t))) { const last = out.at(-1); if (last && last[0] === l) last[1]++; else out.push([l, 1]); } return join(out.filter(([, n]) => (!has('d') || n > 1) && (!has('u') || n === 1)).map(([l, n]) => (has('c') ? `${String(n).padStart(7)} ${l}` : l)), errors); } },
  cut: {
    group: 'text', help: 'Keep one part of each line: cut -d" " -f1, or the first characters: cut -c1-15',
    run: (a, w, s) => {
      const { flags, rest } = options(a, 'dfc');
      const { texts, errors } = read('cut', w, rest, s);
      const spec = flags.get('f') ?? flags.get('c') ?? '';
      const spans = spec.split(',').filter(Boolean).map((x) => { const [lo, hi] = x.includes('-') ? x.split('-') : [x, x]; return [Number(lo || 1), hi === '' ? Infinity : Number(hi)] as const; });
      if (!spans.length || spans.some(([lo, hi]) => !(lo > 0) || !(hi >= lo))) return bad('cut: say which part to keep, such as -f1 or -c1-15');
      const keep = (n: number) => spans.some(([lo, hi]) => n >= lo && n <= hi);
      const d = flags.get('d') || '\t';
      return join(texts.flatMap(([, t]) => lines(t)).map((l) => (flags.has('c') ? [...l].filter((_, i) => keep(i + 1)).join('') : l.includes(d) ? l.split(d).filter((_, i) => keep(i + 1)).join(d) : l)), errors);
    },
  },
  touch: { group: 'files', help: 'Create an empty file', run: ([p], w) => write(w, p, (old) => old ?? '', 'touch') },
  mkdir: { group: 'files', help: 'Create a folder', run: (a, w) => { const p = a.find((x) => !x.startsWith('-')); if (!p) return bad('mkdir: missing operand'); const at = parent(w, p); if ('error' in at) return bad(`mkdir: cannot create directory '${p}': ${at.error}`); if (at.dir.children[at.name]) return a.includes('-p') ? ok() : bad(`mkdir: cannot create directory '${p}': File exists`); if (!can(w, at.dir, 2)) return bad(`mkdir: cannot create directory '${p}': Permission denied`); at.dir.children[at.name] = dir({}, { owner: w.user, group: w.groups[0]!, time: clock(w) }); return ok(); } },
  rm: { group: 'files', help: 'Delete a file. -r deletes a folder. There is no undo', run: (args, w) => { const { rest, has } = options(args); if (!rest.length) return bad('rm: missing operand'); for (const p of rest) { const f = lookup(w, p); if ('error' in f) { if (has('f')) continue; return bad(`rm: cannot remove '${p}': ${f.error}`); } if (f.node.type === 'dir' && !has('r')) return bad(`rm: cannot remove '${p}': Is a directory`); const at = parent(w, p); if ('error' in at || !can(w, at.dir, 2)) return bad(`rm: cannot remove '${p}': Permission denied`); delete at.dir.children[at.name]; } return ok(); } },
  cp: { group: 'files', help: 'Copy a file', run: ([a, b], w) => { if (!a || !b) return bad('cp: say what to copy and where to'); const { texts, errors } = read('cp', w, [a], null); if (errors.length) return bad(errors[0]!); const f = lookup(w, b); return write(w, 'node' in f && f.node.type === 'dir' ? `${b}/${a.split('/').pop()}` : b, () => texts[0]![1], 'cp'); } },
  mv: { group: 'files', help: 'Move or rename a file', run: ([a, b], w) => { if (!a || !b) return bad('mv: say what to move and where to'); const from = parent(w, a); if ('error' in from || !from.dir.children[from.name]) return bad(`mv: cannot stat '${a}': No such file or directory`); const f = lookup(w, b); const to = parent(w, 'node' in f && f.node.type === 'dir' ? `${b}/${from.name}` : b); if ('error' in to) return bad(`mv: cannot move '${a}': ${to.error}`); if (!can(w, from.dir, 2) || !can(w, to.dir, 2)) return bad(`mv: cannot move '${a}': Permission denied`); const node = from.dir.children[from.name]!; delete from.dir.children[from.name]; to.dir.children[to.name] = node; return ok(); } },
  chmod: {
    group: 'files', help: 'Change permissions: chmod 640 file, or chmod o-r file',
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
  stat: { group: 'files', help: 'Show details of one file', run: ([p], w) => { if (!p) return bad('stat: missing operand'); const f = lookup(w, p); if ('error' in f) return bad(`stat: cannot stat '${p}': ${f.error}`); return ok(`  File: ${p}\n  Size: ${sizeOf(f.node)}\nAccess: (${(f.node.mode & 0o7777).toString(8).padStart(4, '0')}/${modeText(f.node)})  Owner: ${f.node.owner}  Group: ${f.node.group}\nModify: ${f.node.time}`); } },
  file: { group: 'files', help: 'Guess what kind of file something is', run: ([p], w) => { if (!p) return bad('file: missing operand'); const f = lookup(w, p); if ('error' in f) return bad(`${p}: cannot open (${f.error})`); if (f.node.type === 'dir') return ok(`${p}: directory`); const c = f.node.content; return ok(`${p}: ${c.startsWith('\u007fELF') ? 'ELF 64-bit LSB executable, x86-64' : c.startsWith('#!') ? `${c.split('\n')[0]!.slice(2).split('/').pop()} script, ASCII text executable` : c.startsWith('PK') ? 'Zip archive data' : c.startsWith('%PDF') ? 'PDF document' : c === '' ? 'empty' : 'ASCII text'}`); } },
  sha256sum: { group: 'text', help: "Show a file's SHA-256 fingerprint. -c LIST checks files against a list", run: (a, w, s) => {
    const { flags, rest, has } = options(a);
    const odd = strange('sha256sum', flags, 'c');
    if (odd) return odd;
    const { texts, errors } = read('sha256sum', w, rest, s);
    return has('c', 'check') ? checkSums(w, texts, errors, has('quiet')) : join(texts.map(([p, t]) => `${sha256(t)}  ${p || '-'}`), errors);
  } },
  base64: { group: 'text', help: 'Encode text as Base64. -d decodes it', run: (a, w, s) => { const { rest, has } = options(a); const { texts, errors } = read('base64', w, rest, s); try { return join(texts.map(([, t]) => (has('d') ? atob(t.trim()) : btoa(t))), errors); } catch { return bad('base64: invalid input'); } } },
  ps: {
    group: 'processes', help: 'List running programs. "ps aux" shows them all',
    run: (a, w) => {
      const all = a.join('').replace('-', '');
      const mine = w.procs.filter((p) => /[aeA]/.test(all) || p.user === w.user);
      if (all.includes('f')) return ok(['UID          PID    PPID  STIME  CMD', ...mine.map((p) => `${p.user.padEnd(9)} ${String(p.pid).padStart(6)}  ${String(p.ppid).padStart(6)}  ${p.start.padEnd(5)}  ${p.command}`)].join('\n'));
      return ok(['USER         PID  %CPU  %MEM  START  COMMAND', ...mine.map((p) => `${p.user.padEnd(9)} ${String(p.pid).padStart(6)} ${p.cpu.toFixed(1).padStart(5)} ${p.mem.toFixed(1).padStart(5)}  ${p.start.padEnd(5)}  ${p.command}`)].join('\n'));
    },
  },
  kill: { group: 'processes', help: 'Stop a running program by its PID', run: (a, w) => { const pid = Number(a.find((x) => /^\d+$/.test(x))); const p = w.procs.find((x) => x.pid === pid); if (!pid) return bad('kill: usage: kill PID'); if (!p) return bad(`kill: (${pid}) - No such process`); if (w.user !== 'root' && p.user !== w.user) return bad(`kill: (${pid}) - Operation not permitted`); w.procs = w.procs.filter((x) => x.pid !== pid); return ok(); } },
  ip: {
    group: 'network', help: 'Show network settings: ip addr, ip route, ip neigh',
    run: ([what = 'addr'], w) => {
      if ('address'.startsWith(what)) return ok(['1: lo: <LOOPBACK,UP>', '    inet 127.0.0.1/8 scope host lo', ...w.interfaces.flatMap((n, i) => [`${i + 2}: ${n.name}: <BROADCAST,MULTICAST,UP>`, `    link/ether ${n.mac} brd ff:ff:ff:ff:ff:ff`, `    inet ${n.ip}/${n.prefix} scope global ${n.name}`, ...(n.ipv6 ? [`    inet6 ${n.ipv6} scope link`] : [])])].join('\n'));
      if ('route'.startsWith(what)) return ok([`default via ${w.gateway} dev ${w.interfaces[0]!.name}`, ...w.interfaces.map((n) => `${toIp(Math.floor(toInt(n.ip)! / 2 ** (32 - n.prefix)) * 2 ** (32 - n.prefix))}/${n.prefix} dev ${n.name} src ${n.ip}`)].join('\n'));
      if ('neighbour'.startsWith(what) || what === 'neigh') return ok(w.neighbours.map((n) => `${n.ip} dev ${w.interfaces[0]!.name} lladdr ${n.mac} REACHABLE`).join('\n'));
      return bad(`Object "${what}" is unknown. Try ip addr, ip route, or ip neigh.`);
    },
  },
  ping: {
    group: 'network', help: 'Check that another computer answers',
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
  traceroute: { group: 'network', help: 'Show every router on the way to a destination', run: ([name], w) => { if (!name) return bad('Usage: traceroute HOST'); const h = reach(w, name); if (!h) return bad(`${name}: Name or service not known`, 2); return ok([`traceroute to ${name} (${h.ip}), 30 hops max`, ...h.route.map(([ip, label, ms], i) => (ip === '*' ? `${String(i + 1).padStart(2)}  * * *` : `${String(i + 1).padStart(2)}  ${label ? `${label} (${ip})` : ip}  ${ms.toFixed(1)} ms`))].join('\n')); } },
  dig: {
    group: 'network', help: 'Ask DNS a question: dig lanternfish.example MX',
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
  ss: { group: 'network', help: 'List network connections. -tulpn shows listening services', run: (a, w) => { const { has } = options(a); const list = w.sockets.filter((s) => (has('l') ? s.state === 'LISTEN' || s.state === 'UNCONN' : has('a') || s.state === 'ESTAB') && ((!has('t') && !has('u')) || (has('t') && s.proto === 'tcp') || (has('u') && s.proto === 'udp'))); return ok(['Netid  State   Local Address:Port      Peer Address:Port       Process', ...list.map((s) => `${s.proto.padEnd(6)} ${s.state.padEnd(7)} ${s.local.padEnd(23)} ${s.peer.padEnd(23)} ${has('p') ? ownerOf(w, s) : ''}`.trimEnd())].join('\n')); } },
};
