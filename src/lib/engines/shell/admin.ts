import { bad, clock, clockDate, human, join, lines, needRoot, ok, options, reach } from './common.ts';
import { can, dir, file, lookup, parent, resolve, sizeOf } from './fs.ts';
import type { Cmd, FsNode, Result, Service, World } from './types.ts';

/** Tools that look after a whole computer. They change the same files and lists that a real one would. */
const asRoot = (w: World): World => ({ ...w, user: 'root', groups: ['root'] });
const textOf = (w: World, path: string): string => { const f = lookup(asRoot(w), path); return 'node' in f && f.node.type === 'file' ? f.node.content : ''; };
const setText = (w: World, path: string, text: string) => { const f = lookup(asRoot(w), path); if ('node' in f && f.node.type === 'file') { f.node.content = text; f.node.time = clock(w); } };
const rows = (w: World, path: string) => lines(textOf(w, path)).map((l) => l.split(':'));
const save = (w: World, path: string, list: string[][]) => setText(w, path, `${list.map((r) => r.join(':')).join('\n')}\n`);

type Account = { name: string; uid: number; gid: number; home: string; shell: string };
export const accounts = (w: World): Account[] => rows(w, '/etc/passwd').map((r) => ({ name: r[0]!, uid: Number(r[2]), gid: Number(r[3]), home: r[5] ?? '', shell: r[6] ?? '' }));
export const groupsOf = (w: World, user: string): string[] => {
  const all = rows(w, '/etc/group');
  const main = accounts(w).find((a) => a.name === user)?.gid;
  return [...all.filter((g) => Number(g[2]) === main), ...all.filter((g) => Number(g[2]) !== main && (g[3] ?? '').split(',').includes(user))].map((g) => g[0]!);
};
const changeGroup = (w: World, group: string, change: (members: string[]) => string[]) => save(w, '/etc/group', rows(w, '/etc/group').map((g) => (g[0] === group ? [g[0]!, g[1]!, g[2]!, change((g[3] ?? '').split(',').filter(Boolean)).join(',')] : g)));

const eachNode = (node: FsNode, visit: (n: FsNode) => void): void => { visit(node); if (node.type === 'dir') for (const c of Object.values(node.children)) eachNode(c, visit); };
const unitName = (n: string) => n.replace(/\.service$/, '');
const find = (w: World, name: string): Service | undefined => w.services?.find((s) => s.name === unitName(name));

function startService(w: World, s: Service) {
  if (!s.active) { w.procs.push(...s.procs); w.sockets.push(...s.sockets); }
  s.active = true;
  s.since = w.date;
  if (s.config) s.loaded = textOf(w, s.config);
}
function stopService(w: World, s: Service) {
  const gone = new Set(s.procs.map((p) => p.pid));
  w.procs = w.procs.filter((p) => !gone.has(p.pid));
  w.sockets = w.sockets.filter((x) => !s.sockets.some((y) => y.local === x.local && y.proto === x.proto));
  s.active = false;
  s.since = w.date;
}
const sshProblem = (text: string): string | null => { const all = lines(text); const i = all.findIndex((l) => l.trim() && !l.trim().startsWith('#') && !/^\s*[A-Z][A-Za-z0-9]+\s+\S+/.test(l)); return i < 0 ? null : `/etc/ssh/sshd_config: line ${i + 1}: Bad configuration option: ${all[i]!.trim().split(/\s+/)[0]}`; };

function systemctl(args: string[], w: World): Result {
  const { rest, has } = options(args);
  const [what = 'list-units', ...names] = rest;
  const all = w.services ?? [];
  if (what === 'list-units' || what === 'list-unit-files') {
    const running = args.some((a) => a.includes('running'));
    const shown = all.filter((s) => (what === 'list-unit-files' ? true : s.active || has('all', 'a')) && (!running || s.active)).sort((a, b) => a.name.localeCompare(b.name));
    if (what === 'list-unit-files') return ok(['UNIT FILE                      STATE', ...shown.map((s) => `${`${s.name}.service`.padEnd(30)} ${s.enabled ? 'enabled' : 'disabled'}`), '', `${shown.length} unit files listed.`].join('\n'));
    return ok(['UNIT                           ACTIVE   SUB      DESCRIPTION', ...shown.map((s) => `${`${s.name}.service`.padEnd(30)} ${s.active ? 'active   running ' : 'inactive dead    '} ${s.about}`), '', `${shown.length} units listed.`].join('\n'));
  }
  if (what === 'daemon-reload') return needRoot(w, 'systemctl') ?? ok();
  if (!names.length) return bad(`systemctl: name a service, such as systemctl ${what} ssh`);
  const out: string[] = [];
  let code = 0;
  for (const n of names) {
    const s = find(w, n);
    if (!s) return bad(what === 'status' || what === 'cat' ? `Unit ${unitName(n)}.service could not be found.` : `Failed to ${what} ${unitName(n)}.service: Unit ${unitName(n)}.service not found.`, 4);
    if (what === 'is-active') { out.push(s.active ? 'active' : 'inactive'); if (!s.active) code = 3; continue; }
    if (what === 'is-enabled') { out.push(s.enabled ? 'enabled' : 'disabled'); if (!s.enabled) code = 1; continue; }
    if (what === 'cat') { out.push(`# ${s.unit}\n${textOf(w, s.unit).trimEnd()}`); continue; }
    if (what === 'status') {
      const log = (w.journal ?? []).filter((l) => new RegExp(` ${s.name === 'ssh' ? 'sshd' : s.name}[\\[:]`).test(l)).slice(-4);
      out.push([`${s.active ? '●' : '○'} ${s.name}.service - ${s.about}`, `     Loaded: loaded (${s.unit}; ${s.enabled ? 'enabled' : 'disabled'})`, `     Active: ${s.active ? 'active (running)' : 'inactive (dead)'} since ${s.since}`, ...(s.active && s.procs[0] ? [`   Main PID: ${s.procs[0].pid} (${s.procs[0].command.split(' ')[0]!.split('/').pop()!.replace(':', '')})`] : []), ...(log.length ? ['', ...log] : [])].join('\n'));
      if (!s.active) code = 3;
      continue;
    }
    if (!['start', 'stop', 'restart', 'reload', 'enable', 'disable', 'mask'].includes(what)) return bad(`Unknown command verb ${what}.`);
    const no = needRoot(w, `systemctl ${what}`);
    if (no) return no;
    if ((what === 'start' || what === 'restart' || what === 'reload') && s.name === 'ssh' && sshProblem(textOf(w, s.config ?? ''))) return bad(`Job for ssh.service failed because the control process exited with error code.\nSee "systemctl status ssh.service" for details. (Test the settings first with: sudo sshd -t)`);
    if (what === 'start' || what === 'restart' || what === 'reload') startService(w, s);
    if (what === 'stop') stopService(w, s);
    if (what === 'enable') { s.enabled = true; if (has('now')) startService(w, s); out.push(`Created symlink /etc/systemd/system/multi-user.target.wants/${s.name}.service → ${s.unit}.`); }
    if (what === 'disable' || what === 'mask') { s.enabled = false; if (has('now')) stopService(w, s); out.push(`Removed "/etc/systemd/system/multi-user.target.wants/${s.name}.service".`); }
  }
  return { ...ok(out.join('\n')), code };
}

function ufw(args: string[], w: World): Result {
  const no = args[0] ? (w.user === 'root' ? null : bad('ERROR: You need to be root to run this script')) : bad('Usage: ufw status | allow | deny | enable');
  if (no) return no;
  const fw = (w.firewall ??= { on: false, incoming: 'deny', rules: [] });
  const [what, ...rest] = args.filter((a) => a !== '--force');
  const named: Record<string, string> = { openssh: '22/tcp', ssh: '22/tcp', http: '80/tcp', https: '443/tcp', 'nginx full': '80,443/tcp' };
  if (what === 'status') return ok(fw.on ? ['Status: active', ...(rest.includes('verbose') ? [`Default: ${fw.incoming} (incoming), allow (outgoing)`] : []), '', 'To                         Action      From', '--                         ------      ----', ...fw.rules.map((r) => `${r.to.padEnd(26)} ${r.action.padEnd(11)} ${r.from}`)].join('\n') : 'Status: inactive');
  if (what === 'enable') { if (!fw.rules.some((r) => r.action === 'ALLOW' && /(^|,)22(\/|,|$)/.test(r.to))) return bad('Stopped by the practice shell: no rule allows SSH on port 22, so you would lock yourself out of this server. Add that rule first.'); fw.on = true; return ok('Firewall is active and enabled on system startup'); }
  if (what === 'disable') { fw.on = false; return ok('Firewall stopped and disabled on system startup'); }
  if (what === 'default') { if (rest[0] !== 'deny' && rest[0] !== 'allow') return bad('Usage: ufw default deny incoming'); if (rest[1] !== 'outgoing') fw.incoming = rest[0]; return ok(`Default ${rest[1] ?? 'incoming'} policy changed to '${rest[0]}'`); }
  const gone = what === 'delete';
  const [verb, ...spec] = gone ? rest : [what!, ...rest];
  if (verb !== 'allow' && verb !== 'deny' && verb !== 'limit') return bad(`ERROR: Invalid syntax: ${args.join(' ')}`);
  const from = spec.includes('from') ? spec[spec.indexOf('from') + 1] : 'Anywhere';
  let port = spec.includes('port') ? spec[spec.indexOf('port') + 1] : spec.includes('from') ? 'Anywhere' : spec.join(' ');
  if (!port || !from) return bad('ERROR: Say which port, such as: ufw allow 443/tcp');
  port = named[port.toLowerCase()] ?? port;
  if (spec.includes('proto')) port += `/${spec[spec.indexOf('proto') + 1]}`;
  if (!/^[\d,:]+(\/(tcp|udp))?$/.test(port) && port !== 'Anywhere') return bad(`ERROR: Could not find a profile matching '${port}'`);
  const rule = { action: verb === 'deny' ? 'DENY' as const : 'ALLOW' as const, to: port, from };
  const same = (r: typeof rule) => r.action === rule.action && r.to.split('/')[0] === rule.to.split('/')[0] && r.from === rule.from;
  if (gone) { const before = fw.rules.length; fw.rules = fw.rules.filter((r) => !same(r)); return before === fw.rules.length ? bad('Could not delete non-existent rule') : ok('Rule deleted'); }
  if (fw.rules.some(same)) return ok('Skipping adding existing rule');
  fw.rules.push(rule);
  return ok(fw.on ? 'Rule added' : 'Rules updated');
}

function apt(args: string[], w: World): Result {
  const { rest, has } = options(args);
  const [what, ...names] = rest;
  const all = (w.packages ??= {});
  const waiting = Object.entries(all).filter(([, p]) => p.next);
  if (what === 'list') { const only = has('upgradable'); return ok(['Listing... Done', ...Object.entries(all).filter(([, p]) => !only || p.next).map(([n, p]) => (only ? `${n}/noble-updates,noble-security ${p.next} amd64 [upgradable from: ${p.version}]` : `${n}/noble,now ${p.version} amd64 [installed]`))].join('\n')); }
  if (what === 'show') { const p = all[names[0] ?? '']; return p ? ok(`Package: ${names[0]}\nVersion: ${p.version}\nDescription: ${p.about}`) : bad(`N: Unable to locate package ${names[0]}`, 100); }
  if (!['update', 'upgrade', 'full-upgrade', 'install', 'remove', 'purge', 'autoremove'].includes(what ?? '')) return bad(`E: Invalid operation ${what ?? ''}`, 100);
  if (w.user !== 'root') return bad('E: Could not open lock file /var/lib/dpkg/lock-frontend - open (13: Permission denied)\nE: Unable to acquire the dpkg frontend lock, are you root?', 100);
  if (what === 'update') return ok(`Hit:1 http://archive.ubuntu.example noble InRelease\nHit:2 http://security.ubuntu.example noble-security InRelease\nReading package lists... Done\n${waiting.length ? `${waiting.length} packages can be upgraded. Run 'apt list --upgradable' to see them.` : 'All packages are up to date.'}`);
  if (what === 'upgrade' || what === 'full-upgrade') { for (const [, p] of waiting) { p.version = p.next!; delete p.next; } return ok(`${waiting.map(([n, p]) => `Setting up ${n} (${p.version}) ...`).join('\n')}${waiting.length ? '\n' : ''}${waiting.length} upgraded, 0 newly installed, 0 to remove.`); }
  if (what === 'autoremove') return ok('0 upgraded, 0 newly installed, 0 to remove.');
  if (!names.length) return bad('E: Name a package.', 100);
  const out: string[] = [];
  for (const n of names) {
    if (what === 'install') { if (all[n]) { out.push(`${n} is already the newest version (${all[n].version}).`); continue; } all[n] = { version: '1.0', about: n }; out.push(`Setting up ${n} (1.0) ...`); continue; }
    if (!all[n]) return bad(`Package '${n}' is not installed, so not removed`, 100);
    for (const s of w.services?.filter((x) => x.pkg === n) ?? []) stopService(w, s);
    w.services = w.services?.filter((x) => x.pkg !== n);
    delete all[n];
    out.push(`Removing ${n} ...`);
  }
  return ok(out.join('\n'));
}

export const adminTools: Record<string, Cmd> = {
  id: { group: 'users', help: 'Show the number and groups of a user', run: ([name], w) => { if (!name || name === w.user) return ok(`uid=${w.uid}(${w.user}) gid=${w.uid}(${w.groups[0]}) groups=${w.groups.join(',')}`); const a = accounts(w).find((x) => x.name === name); return a ? ok(`uid=${a.uid}(${name}) gid=${a.gid}(${groupsOf(w, name)[0] ?? a.gid}) groups=${groupsOf(w, name).join(',')}`) : bad(`id: '${name}': no such user`); } },
  groups: { group: 'users', help: 'Show the groups of a user', run: ([name], w) => (name ? (accounts(w).some((a) => a.name === name) ? ok(`${name} : ${groupsOf(w, name).join(' ')}`) : bad(`groups: '${name}': no such user`)) : ok(w.groups.join(' '))) },
  getent: { group: 'users', help: 'Look up a user or a group: getent group sudo', run: ([db = '', key], w) => { const hit = rows(w, `/etc/${db}`).filter((r) => !key || r[0] === key); return hit.length ? ok(hit.map((r) => r.join(':')).join('\n')) : { ...ok(), code: 2 }; } },
  useradd: {
    group: 'users', help: 'Create a user. -m makes a home folder, -s sets the shell, -G adds groups',
    run: (args, w) => {
      const no = needRoot(w, 'useradd');
      if (no) return no;
      const { flags, rest, has } = options(args, 'sGcu');
      const name = rest[0];
      if (!name || !/^[a-z_][a-z0-9_.-]*$/.test(name)) return bad(`useradd: invalid user name '${name ?? ''}'`, 3);
      const all = accounts(w);
      if (all.some((a) => a.name === name)) return bad(`useradd: user '${name}' already exists`, 9);
      const uid = Number(flags.get('u') ?? Math.max(1000, ...all.map((a) => a.uid).filter((u) => u < 60000)) + 1);
      setText(w, '/etc/passwd', `${textOf(w, '/etc/passwd')}${name}:x:${uid}:${uid}:${flags.get('c') ?? ''}:/home/${name}:${flags.get('s') ?? '/bin/sh'}\n`);
      setText(w, '/etc/group', `${textOf(w, '/etc/group')}${name}:x:${uid}:\n`);
      if (textOf(w, '/etc/shadow')) setText(w, '/etc/shadow', `${textOf(w, '/etc/shadow')}${name}:!:20475:0:99999:7:::\n`);
      for (const g of (flags.get('G') ?? '').split(',').filter(Boolean)) changeGroup(w, g, (m) => [...m, name]);
      if (has('m')) { const h = lookup(asRoot(w), '/home'); if ('node' in h && h.node.type === 'dir') h.node.children[name] = dir({}, { owner: name, mode: 0o750, time: clock(w) }); }
      return ok();
    },
  },
  userdel: { group: 'users', help: 'Delete a user. -r deletes the home folder too', run: (args, w) => { const no = needRoot(w, 'userdel'); if (no) return no; const { rest, has } = options(args); const name = rest[0] ?? ''; const a = accounts(w).find((x) => x.name === name); if (!a) return bad(`userdel: user '${name}' does not exist`, 6); for (const f of ['/etc/passwd', '/etc/shadow']) save(w, f, rows(w, f).filter((r) => r[0] !== name)); save(w, '/etc/group', rows(w, '/etc/group').filter((g) => g[0] !== name).map((g) => [g[0]!, g[1]!, g[2]!, (g[3] ?? '').split(',').filter((m) => m && m !== name).join(',')])); if (has('r')) { const at = parent(asRoot(w), a.home); if (!('error' in at)) delete at.dir.children[at.name]; } return ok(); } },
  usermod: {
    group: 'users', help: 'Change a user. -aG adds a group, -L locks the password, -s changes the shell',
    run: (args, w) => {
      const no = needRoot(w, 'usermod');
      if (no) return no;
      const { flags, rest, has } = options(args.map((a) => (a === '-aG' || a === '-Ga' ? '-G' : a)), 'Gs');
      const adds = args.some((a) => /^-[A-Za-z]*a/.test(a));
      const name = rest[0] ?? '';
      if (!accounts(w).some((a) => a.name === name)) return bad(`usermod: user '${name}' does not exist`, 6);
      const want = (flags.get('G') ?? '').split(',').filter(Boolean);
      for (const g of want) if (!rows(w, '/etc/group').some((r) => r[0] === g)) return bad(`usermod: group '${g}' does not exist`, 6);
      if (has('G')) for (const [g] of rows(w, '/etc/group')) changeGroup(w, g!, (m) => (want.includes(g!) ? [...new Set([...m, name])] : adds ? m : m.filter((x) => x !== name)));
      const shadow = (f: (h: string) => string) => save(w, '/etc/shadow', rows(w, '/etc/shadow').map((r) => (r[0] === name ? [r[0]!, f(r[1]!), ...r.slice(2)] : r)));
      if (has('L')) shadow((h) => (h.startsWith('!') ? h : `!${h}`));
      if (has('U')) shadow((h) => h.replace(/^!/, ''));
      if (has('s')) save(w, '/etc/passwd', rows(w, '/etc/passwd').map((r) => (r[0] === name ? [...r.slice(0, 6), flags.get('s')!] : r)));
      return ok();
    },
  },
  gpasswd: { group: 'users', help: 'Take a user out of a group: gpasswd -d NAME GROUP', run: (args, w) => { const no = needRoot(w, 'gpasswd'); if (no) return no; const add = args[0] === '-a'; if (!add && args[0] !== '-d') return bad('Usage: gpasswd -d NAME GROUP'); const [, name = '', group = ''] = args; const g = rows(w, '/etc/group').find((r) => r[0] === group); if (!g) return bad(`gpasswd: group '${group}' does not exist in /etc/group`, 3); if (!add && !(g[3] ?? '').split(',').includes(name)) return bad(`gpasswd: user '${name}' is not a member of '${group}'`, 3); changeGroup(w, group, (m) => (add ? [...new Set([...m, name])] : m.filter((x) => x !== name))); return ok(add ? `Adding user ${name} to group ${group}` : `Removing user ${name} from group ${group}`); } },
  passwd: { group: 'users', help: 'Lock a password with -l, or show its state with -S', run: (args, w) => { const { rest, has } = options(args); const name = rest[0] ?? w.user; if (!has('l', 'u', 'S')) return bad('passwd: this practice shell never asks for a password. Use -l to lock one, or -S to see its state.'); const no = needRoot(w, 'passwd'); if (no) return no; const row = rows(w, '/etc/shadow').find((r) => r[0] === name); if (!row) return bad(`passwd: user '${name}' does not exist`); if (has('S')) return ok(`${name} ${/^[!*]/.test(row[1]!) ? 'L' : 'P'} 2027-01-11 0 99999 7 -1`); save(w, '/etc/shadow', rows(w, '/etc/shadow').map((r) => (r[0] === name ? [name, has('l') ? `!${r[1]!.replace(/^!/, '')}` : r[1]!.replace(/^!/, ''), ...r.slice(2)] : r))); return ok('passwd: password changed.'); } },
  chown: { group: 'files', help: 'Change the owner: chown user:group file. -R for a whole folder', run: (args, w) => { const { rest, has } = options(args); const [who, ...paths] = rest; if (!who || !paths.length) return bad('chown: say the new owner and the file, such as chown root:root notes.txt'); const no = w.user === 'root' ? null : bad(`chown: changing ownership of '${paths[0]}': Operation not permitted`); if (no) return no; const [owner, group] = who.split(':'); if (owner && !accounts(w).some((a) => a.name === owner)) return bad(`chown: invalid user: '${who}'`); for (const p of paths) { const f = lookup(w, p); if ('error' in f) return bad(`chown: cannot access '${p}': ${f.error}`); const set = (n: FsNode) => { if (owner) n.owner = owner; if (group) n.group = group; }; if (has('R')) eachNode(f.node, set); else set(f.node); } return ok(); } },
  who: { group: 'users', help: 'Show who is signed in now', run: (_, w) => ok((w.logins ?? []).filter((l) => l.includes('still logged in')).map((l) => l.replace(/\s+still logged in/, '')).join('\n')) },
  last: { group: 'users', help: 'Show earlier sign-ins, newest first', run: (args, w) => { const { flags, rest } = options(args, 'n'); const all = (w.logins ?? []).filter((l) => !rest[0] || l.startsWith(`${rest[0]} `)); return ok([...all.slice(0, Number(flags.get('n') ?? 50)), '', 'wtmp begins Mon Jan 11 08:00:02 2027'].join('\n')); } },

  systemctl: { group: 'services', help: 'Look at and control services: status, start, stop, restart, enable, disable, cat', run: systemctl },
  journalctl: {
    group: 'services', help: 'Read the system journal. -u ssh for one service, -n 20 for the last lines, --since "2027-01-22 02:00"',
    run: (args, w) => {
      const { flags, rest } = options(args.flatMap((a, i) => (a === '--since' || a === '--until' ? [`${a}=${args[i + 1] ?? ''}`] : args[i - 1] === '--since' || args[i - 1] === '--until' ? [] : [a])), 'ungp');
      if (rest.length) return bad(`journalctl: I do not know "${rest[0]}". Try journalctl -u ssh`);
      const unit = flags.has('u') ? unitName(flags.get('u')!) : null;
      if (unit && !find(w, unit)) return ok('-- No entries --');
      const year = clockDate(w).getUTCFullYear();
      const at = (l: string) => new Date(`${l.slice(0, 15)} ${year} UTC`).getTime();
      const when = (t: string) => { if (t === 'today') t = '00:00'; const full = /^\d\d:\d\d/.test(t) ? `${clockDate(w).toISOString().slice(0, 10)} ${t}` : t; return new Date(`${full.trim().replace(' ', 'T')}${full.includes(':') ? '' : 'T00:00'}Z`).getTime(); };
      const [from, to] = [flags.get('since'), flags.get('until')];
      if ((from && Number.isNaN(when(from))) || (to && Number.isNaN(when(to)))) return bad('Failed to parse timestamp. Write it like "2027-01-22 02:00".');
      let all = (w.journal ?? []).filter((l) => (!unit || new RegExp(`^.{15} \\S+ ${unit === 'ssh' ? 'sshd' : unit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\[:]`).test(l)) && (!from || at(l) >= when(from)) && (!to || at(l) <= when(to)) && (!flags.has('g') || new RegExp(flags.get('g')!, 'i').test(l)));
      if (flags.has('n')) all = all.slice(-Number(flags.get('n')));
      return ok(all.length ? all.join('\n') : '-- No entries --');
    },
  },
  crontab: { group: 'services', help: 'Show scheduled jobs. sudo crontab -l -u NAME for another user', run: (args, w) => { const { flags, has } = options(args, 'u'); const user = flags.get('u') ?? w.user; if (user !== w.user && w.user !== 'root') return bad('crontab: must be privileged to use -u'); if (has('r')) { const at = parent(asRoot(w), `/var/spool/cron/crontabs/${user}`); if (!('error' in at)) delete at.dir.children[at.name]; return ok(); } if (!has('l')) return bad('crontab: this practice shell can show jobs with -l and delete them with -r.'); const t = textOf(w, `/var/spool/cron/crontabs/${user}`); return t ? ok(t.trimEnd()) : bad(`no crontab for ${user}`); } },
  ufw: { group: 'services', help: 'The firewall: status, allow 443/tcp, deny, enable', run: ufw },
  apt: { group: 'services', help: 'Install, update, and remove software', run: apt },
  sshd: { group: 'services', help: 'Test the settings of the SSH server with sshd -t', run: (args, w) => { if (args[0] !== '-t') return bad('sshd: here you can only test the settings, with sshd -t'); const no = needRoot(w, 'sshd'); if (no) return no; const p = sshProblem(textOf(w, '/etc/ssh/sshd_config')); return p ? bad(p, 255) : ok(); } },

  curl: {
    group: 'network', help: 'Fetch a web address. -I shows only the headers, -o saves to a file',
    run: (args, w) => {
      const { flags, rest, has } = options(args, 'om');
      const url = rest[0];
      if (!url) return bad('curl: try curl http://localhost', 2);
      const full = /^\w+:\/\//.test(url) ? url : `http://${url}`;
      const m = /^(https?):\/\/([^/:]+)(?::(\d+))?/.exec(full);
      if (!m) return bad(`curl: (3) URL rejected: ${url}`, 3);
      const port = m[3] ?? (m[1] === 'https' ? '443' : '80');
      const page = w.web?.[full.replace(/\/$/, '')] ?? w.web?.[`${full.replace(/\/$/, '')}/`];
      const local = m[2] === 'localhost' || m[2] === '127.0.0.1';
      if (!page && !local && !reach(w, m[2]!)) return bad(`curl: (6) Could not resolve host: ${m[2]}`, 6);
      if (!page || (local && !w.sockets.some((s) => s.state === 'LISTEN' && s.local.endsWith(`:${port}`)))) return bad(`curl: (7) Failed to connect to ${m[2]} port ${port}: Connection refused`, 7);
      const head = [`HTTP/1.1 ${page.status} ${{ 200: 'OK', 301: 'Moved Permanently', 403: 'Forbidden', 404: 'Not Found' }[page.status] ?? ''}`, ...Object.entries(page.headers ?? {}).map(([k, v]) => `${k}: ${v}`)].join('\n');
      if (flags.has('o')) { const at = parent(w, flags.get('o')!); if ('error' in at) return bad(`curl: (23) ${at.error}`, 23); if (!can(w, at.dir, 2)) return bad('curl: (23) Permission denied', 23); at.dir.children[at.name] = file(page.body, { owner: w.user, group: w.groups[0]!, time: clock(w) }); return ok(); }
      return ok(has('I') ? head : (has('i') ? `${head}\n\n` : '') + page.body.replace(/\n$/, ''));
    },
  },
  lsof: { group: 'network', help: 'Show which program has a port open: sudo lsof -i :22', run: (args, w) => { const i = args.findIndex((a) => a.startsWith('-i')); if (i < 0) return bad('lsof: here you can look at ports, for example sudo lsof -i :22'); const port = /:(\d+)/.exec(args[i]!.slice(2) || (args[i + 1] ?? ''))?.[1]; const seen = w.sockets.flatMap((s) => { const pid = Number(/pid=(\d+)/.exec(s.process)?.[1]); const p = w.procs.find((x) => x.pid === pid); return p && (w.user === 'root' || p.user === w.user) && (!port || s.local.endsWith(`:${port}`) || s.peer.endsWith(`:${port}`)) ? [`${(/"([^"]+)"/.exec(s.process)?.[1] ?? '').slice(0, 9).padEnd(10)} ${String(pid).padStart(5)} ${p.user.padEnd(9)} ${s.proto.toUpperCase()}  ${s.local.replace('0.0.0.0', '*')}${s.state === 'LISTEN' ? ' (LISTEN)' : ` -> ${s.peer} (ESTABLISHED)`}`] : []; }); return seen.length ? ok(['COMMAND      PID USER      TYPE NAME', ...seen].join('\n')) : { ...ok(), code: 1 }; } },
  uptime: { group: 'system', help: 'Show how long the computer has been running, and how busy it is', run: (_, w) => { const busy = w.procs.reduce((n, p) => n + p.cpu, 0) / 100; const mins = Math.max(1, (clockDate(w).getUTCHours() * 60 + clockDate(w).getUTCMinutes()) - 481); return ok(` ${w.date.split(/\s+/)[3]} up 11 days, ${String(Math.floor(mins / 60) % 24).padStart(2)}:${String(((mins % 60) + 60) % 60).padStart(2, '0')},  ${(w.logins ?? []).filter((l) => l.includes('still')).length || 1} user,  load average: ${(busy + 0.08).toFixed(2)}, ${(busy * 0.9 + 0.06).toFixed(2)}, ${(busy * 0.7 + 0.05).toFixed(2)}`); } },
  df: { group: 'system', help: 'Show how full the disks are. -h is easier to read', run: () => ok('Filesystem      Size  Used Avail Use% Mounted on\n/dev/vda1        40G   27G   11G  72% /\ntmpfs           2.0G     0  2.0G   0% /dev/shm') },
  free: { group: 'system', help: 'Show how much memory is in use', run: () => ok('               total        used        free      shared  buff/cache   available\nMem:           3.8Gi       1.4Gi       0.6Gi        12Mi       1.9Gi       2.2Gi\nSwap:          2.0Gi          0B       2.0Gi') },
  du: { group: 'files', help: 'Show how much space a folder takes: du -sh /var/log', run: (args, w) => { const { rest } = options(args); return join((rest.length ? rest : ['.']).map((p) => { const f = lookup(w, p); if ('error' in f) return `du: cannot access '${p}': ${f.error}`; let n = 0; eachNode(f.node, (x) => { n += sizeOf(x); }); return `${human(n)}\t${p}`; }), []); } },
};

export { resolve };
