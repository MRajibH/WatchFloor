'use client';

import { useState } from 'react';
import type { PowerShellLab } from '@content/labs/types.ts';
import { commands, runPs } from '@/lib/engines/powershell/run';
import { itemAt, resolve } from '@/lib/engines/powershell/tree';
import { Console, common } from '../console';
import type { EngineProps } from '../shared';

export default function PowerShellEngine({ lab, done, meet }: EngineProps<PowerShellLab>) {
  const [world] = useState(lab.world);
  const prompt = () => `PS ${world.cwd}>`;
  const run = (line: string) => {
    const r = runPs(line, world);
    for (const [goal, check] of Object.entries(lab.checks)) if (check(r)) meet(goal);
    return { out: r.out, ok: r.ok, clear: r.clear ?? false };
  };
  const complete = (line: string) => {
    // The last word, which may be an open quote, a parameter, a command, or a path.
    const word = /(?:["'][^"']*|[^\s|({;,"']*)$/.exec(line)![0];
    const before = line.slice(0, line.length - word.length);
    const quote = /^["']/.exec(word)?.[0] ?? '';
    const typed = word.slice(quote.length);
    const last = Math.max(...Object.keys(commands).map((k) => before.toLowerCase().lastIndexOf(`${k.toLowerCase()} `)));
    if (typed.startsWith('-')) {
      const name = Object.keys(commands).filter((k) => before.toLowerCase().startsWith(`${k.toLowerCase()} `, last)).sort((a, b) => b.length - a.length)[0];
      const hit = name && common(commands[name]!.params.split(' ').map((p) => `-${p.replace(/[?:].*$/, '')}`), typed);
      return hit ? before + hit.text + (hit.only ? ' ' : '') : null;
    }
    if (!quote && !/[\\:]/.test(typed) && /(?:^|[|({;=]\s*)$/.test(before)) { const hit = common(Object.keys(commands), typed); return hit && before + hit.text + (hit.only ? ' ' : ''); }
    const cut = Math.max(typed.lastIndexOf('\\'), typed.lastIndexOf('/'));
    const folder = itemAt(world, resolve(world, cut >= 0 ? typed.slice(0, cut + 1) : '.'));
    const hit = common(Object.values(folder?.children ?? {}).filter((x) => !x.hidden || typed.slice(cut + 1)).map((x) => x.name), typed.slice(cut + 1));
    if (!hit) return null;
    const path = typed.slice(0, cut + 1) + hit.text;
    return before + (/\s/.test(path) && !quote ? `'${path}${hit.only ? "'" : ''}` : quote + path + (quote && hit.only ? quote : ''));
  };
  return <Console intro={lab.intro} prompt={prompt()} promptNow={prompt} run={run} complete={complete} history={() => world.history} answers={lab.answers} done={done} meet={meet} errors note={<>Type <code>help</code> for a start. Tab completes commands, parameters, and paths. The up arrow brings back earlier lines.</>} />;
}
