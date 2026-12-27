'use client';

import { useState } from 'react';
import type { TerminalLab } from '@content/labs/types.ts';
import { lookup } from '@/lib/engines/shell/fs';
import { commands, runLine } from '@/lib/engines/shell/run';
import type { World } from '@/lib/engines/shell/types';
import { Console, common } from '../console';
import type { EngineProps } from '../shared';

const promptOf = (w: World) => `${w.user}@${w.host}:${w.cwd === w.home ? '~' : w.cwd.startsWith(`${w.home}/`) ? `~${w.cwd.slice(w.home.length)}` : w.cwd}$`;

export default function TerminalEngine({ lab, done, meet }: EngineProps<TerminalLab>) {
  // The machine changes in place, as a real one does. React only sees what was printed.
  const [world] = useState(lab.world);
  const run = (line: string) => {
    const r = runLine(line, world);
    for (const [goal, check] of Object.entries(lab.checks)) if (check(r)) meet(goal);
    return { out: r.out, ok: r.code === 0, clear: r.clear ?? false };
  };
  const complete = (line: string) => {
    const words = line.split(' ');
    const word = words.at(-1)!;
    const at = word.lastIndexOf('/');
    const found = lookup(world, at >= 0 ? word.slice(0, at) || '/' : '.');
    const names = words.length === 1 ? Object.keys(commands) : 'node' in found && found.node.type === 'dir' ? Object.entries(found.node.children).map(([n, x]) => n + (x.type === 'dir' ? '/' : '')) : [];
    const hit = common(names.filter((n) => n.startsWith(word.slice(at + 1))), word.slice(at + 1));
    return hit && [...words.slice(0, -1), word.slice(0, at + 1) + hit.text + (hit.only && !hit.text.endsWith('/') ? ' ' : '')].join(' ');
  };
  return <Console intro={lab.intro} prompt={promptOf(world)} promptNow={() => promptOf(world)} run={run} complete={complete} history={() => world.history} answers={lab.answers} done={done} meet={meet} note={<>Type <code>help</code> to see the commands. Tab completes a name. The up arrow brings back earlier commands.</>} />;
}
