import { adminTools } from './admin.ts';
import { basics } from './basics.ts';
import { type Shell, newShell, onPath, runTop, shellWords } from './bash.ts';
import { bad, ok } from './common.ts';
import { gitCommands } from './git.ts';
import { opensslCommand } from './openssl.ts';
import { textTools } from './text.ts';
import type { Cmd, Run, World } from './types.ts';

const topics = ['files', 'text', 'users', 'processes', 'services', 'network', 'scripts', 'system'];

export const commands: Record<string, Cmd> = {
  help: {
    group: 'system', help: 'List the commands here. "help text" shows one topic',
    run: ([topic]) => {
      const of = (g: string) => Object.entries(commands).filter(([, c]) => c.group === g).sort(([a], [b]) => a.localeCompare(b));
      if (topic && commands[topic]) return ok(`${topic}: ${commands[topic].help}`);
      if (topic && topics.includes(topic)) return ok(of(topic).map(([n, c]) => `  ${n.padEnd(11)} ${c.help}`).join('\n'));
      return ok(`${topics.map((g) => `${g.padEnd(10)} ${of(g).map(([n]) => n).join(' ')}`).join('\n')}\n\nType "help files" for one topic, or "help grep" for one command.\nJoin commands with |, save output with > file, and use the up arrow for earlier commands.`);
    },
  },
  man: { group: 'system', help: 'Say what a command does', run: ([name], w) => (name && Object.hasOwn(commands, name) ? ok(`${name}: ${commands[name]!.help}`) : name && onPath(w, name) ? ok(`${name}: a script on this computer. Read it with cat ${onPath(w, name)}`) : bad(name ? `No manual entry for ${name}` : 'What manual page do you want?')) },
  ...basics, ...textTools, ...adminTools, ...gitCommands, ...opensslCommand, ...shellWords,
};

/** Variables and functions stay alive between two lines, one shell for each practice computer. */
const shells = new WeakMap<World, Shell>();

/** Runs one line. The world changes in place, exactly like a real machine would. */
export function runLine(line: string, w: World): Run {
  const text = line.trim();
  if (text) w.history.push(text);
  let sh = shells.get(w);
  if (!sh) { sh = newShell(w, commands); shells.set(w, sh); }
  Object.assign(sh, { steps: 0, clear: false, first: null });
  let screen = '';
  const show = (t: string) => { screen += t; };
  const code = runTop(sh, text, { inp: null, out: show, err: show });
  sh.last = code;
  return { out: screen.replace(/\n$/, ''), code, line: text, argv: sh.first ?? [], world: w, ...(sh.clear ? { clear: true } : {}) };
}
