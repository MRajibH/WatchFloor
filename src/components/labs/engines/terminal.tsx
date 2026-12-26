'use client';

import { type KeyboardEvent, useEffect, useRef, useState } from 'react';
import type { TerminalLab } from '@content/labs/types.ts';
import { lookup } from '@/lib/engines/shell/fs';
import { commands, runLine } from '@/lib/engines/shell/run';
import type { World } from '@/lib/engines/shell/types';
import { AnswerBox, type EngineProps } from '../shared';

type Entry = { prompt: string; line: string; out: string };
const promptOf = (w: World) => `${w.user}@${w.host}:${w.cwd === w.home ? '~' : w.cwd.startsWith(`${w.home}/`) ? `~${w.cwd.slice(w.home.length)}` : w.cwd}$`;

export default function TerminalEngine({ lab, done, meet }: EngineProps<TerminalLab>) {
  // The machine changes in place, as a real one does. React only sees what was printed.
  const [world] = useState(lab.world);
  const [prompt, setPrompt] = useState(() => promptOf(world));
  const [entries, setEntries] = useState<Entry[]>([]);
  const [line, setLine] = useState('');
  const [back, setBack] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { screen.current?.scrollTo({ top: screen.current.scrollHeight }); }, [entries]);

  const submit = () => {
    const run = runLine(line, world);
    setEntries((all) => (run.clear ? [] : [...all.slice(-120), { prompt, line, out: run.out }]));
    setPrompt(promptOf(world));
    setLine('');
    setBack(0);
    for (const [goal, check] of Object.entries(lab.checks)) if (check(run)) meet(goal);
  };

  const complete = () => {
    const words = line.split(' ');
    const word = words.at(-1)!;
    const at = word.lastIndexOf('/');
    const found = lookup(world, at >= 0 ? word.slice(0, at) || '/' : '.');
    const names = words.length === 1 ? Object.keys(commands) : 'node' in found && found.node.type === 'dir' ? Object.entries(found.node.children).map(([n, x]) => n + (x.type === 'dir' ? '/' : '')) : [];
    const hits = names.filter((n) => n.startsWith(word.slice(at + 1)));
    if (!hits.length) return;
    let same = hits[0]!;
    for (const h of hits) while (!h.startsWith(same)) same = same.slice(0, -1);
    setLine([...words.slice(0, -1), word.slice(0, at + 1) + same + (hits.length === 1 && !same.endsWith('/') ? ' ' : '')].join(' '));
  };

  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const h = world.history;
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(h.length, Math.max(0, back + (e.key === 'ArrowUp' ? 1 : -1)));
      setBack(next);
      setLine(next ? h[h.length - next]! : '');
    } else if (e.key === 'Tab' && line && !e.shiftKey) { e.preventDefault(); complete(); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setEntries([]); }
  };

  return (
    <div>
      <p className="px-5 pt-5 pb-4 max-w-[70ch]">{lab.intro}</p>
      <div ref={screen} onClick={() => !getSelection()?.toString() && input.current?.focus()} className="h-96 overflow-auto border-y border-line bg-ink-0 px-4 py-3 font-mono text-[0.88rem] leading-relaxed" data-keys>
        <div role="log" aria-label="Terminal output">
          {entries.map((e, i) => (
            <div key={i}><p className="whitespace-pre-wrap"><span className="text-friendly">{e.prompt}</span> {e.line}</p>{e.out && <pre className="mb-1 text-text-2">{e.out}</pre>}</div>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <label htmlFor={`t-${lab.id}`} className="shrink-0 text-friendly"><span className="sr-only">Command line, </span>{prompt}</label>
          <input ref={input} id={`t-${lab.id}`} value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={onKey} className="min-w-0 flex-1 bg-transparent caret-[var(--signal)] outline-none" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" />
        </form>
      </div>
      <p className="px-5 py-2 text-sm text-text-3">Type <code>help</code> to see the commands. Tab completes a name. The up arrow brings back earlier commands.</p>
      {lab.answers && <div className="space-y-3 border-t border-line px-5 py-4">{Object.entries(lab.answers).map(([goal, a]) => <AnswerBox key={goal} label={a.label} accept={a.accept} done={done.includes(goal)} onRight={() => meet(goal)} />)}</div>}
    </div>
  );
}
