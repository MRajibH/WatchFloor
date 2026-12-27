'use client';

import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { AnswerBox } from './shared';

export type Printed = { out: string; ok: boolean; clear?: boolean };
type Entry = Printed & { prompt: string; line: string };

/** The screen, the prompt, and the keys of a terminal. What the words mean is up to `run`. */
export function Console({ intro, prompt: start, run, promptNow, complete, history, note, answers, done, meet, errors = false }: {
  intro: string; prompt: string; run: (line: string) => Printed; promptNow: () => string;
  /** Gives the line back with the last word completed, or null. */
  complete: (line: string) => string | null;
  history: () => string[]; note: ReactNode; answers?: Record<string, { label: string; accept: RegExp }> | undefined; done: string[]; meet: (goal: string) => void;
  /** Shows output of failed lines in the warning colour. */
  errors?: boolean;
}) {
  const id = useId();
  const [prompt, setPrompt] = useState(start);
  const [entries, setEntries] = useState<Entry[]>([]);
  const [line, setLine] = useState('');
  const [back, setBack] = useState(0);
  const screen = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => { screen.current?.scrollTo({ top: screen.current.scrollHeight }); }, [entries]);

  const submit = () => {
    const r = run(line);
    setEntries((all) => (r.clear ? (r.out ? [{ ...r, prompt, line }] : []) : [...all.slice(-120), { ...r, prompt, line }]));
    setPrompt(promptNow());
    setLine('');
    setBack(0);
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    const h = history();
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.min(h.length, Math.max(0, back + (e.key === 'ArrowUp' ? 1 : -1)));
      setBack(next);
      setLine(next ? h[h.length - next]! : '');
    } else if (e.key === 'Tab' && line && !e.shiftKey) { e.preventDefault(); const full = complete(line); if (full !== null) setLine(full); }
    else if (e.key === 'l' && e.ctrlKey) { e.preventDefault(); setEntries([]); }
  };

  return (
    <div>
      <p className="px-5 pt-5 pb-4 max-w-[70ch]">{intro}</p>
      <div ref={screen} onClick={() => !getSelection()?.toString() && input.current?.focus()} className="h-96 overflow-auto border-y border-line bg-ink-0 px-4 py-3 font-mono text-[0.88rem] leading-relaxed" data-keys>
        <div role="log" aria-label="Terminal output">
          {entries.map((e, i) => (
            <div key={i}><p className="whitespace-pre-wrap"><span className="text-friendly">{e.prompt}</span> {e.line}</p>{e.out && <pre className={`mb-1 ${errors && !e.ok ? 'text-hostile whitespace-pre-wrap' : 'text-text-2'}`}>{e.out}</pre>}</div>
          ))}
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); submit(); }}>
          <label htmlFor={id} className="shrink-0 text-friendly"><span className="sr-only">Command line, </span>{prompt}</label>
          <input ref={input} id={id} value={line} onChange={(e) => setLine(e.target.value)} onKeyDown={onKey} className="min-w-0 flex-1 bg-transparent caret-[var(--signal)] outline-none" autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="go" />
        </form>
      </div>
      <p className="px-5 py-2 text-sm text-text-3">{note}</p>
      {answers && <div className="space-y-3 border-t border-line px-5 py-4">{Object.entries(answers).map(([goal, a]) => <AnswerBox key={goal} label={a.label} accept={a.accept} done={done.includes(goal)} onRight={() => meet(goal)} />)}</div>}
    </div>
  );
}

/** The longest beginning that all the names share. */
export function common(names: string[], typed: string): { text: string; only: boolean } | null {
  const hits = names.filter((n) => n.toLowerCase().startsWith(typed.toLowerCase()));
  if (!hits.length) return null;
  let same = hits[0]!;
  for (const h of hits) while (!h.toLowerCase().startsWith(same.toLowerCase())) same = same.slice(0, -1);
  return { text: same, only: hits.length === 1 };
}
