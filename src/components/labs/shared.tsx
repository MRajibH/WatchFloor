'use client';

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from 'react';
import type { Finding, Goal } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';

export type EngineProps<T> = { lab: T; done: string[]; meet: (goal: string) => void };

/** Goals with three hints each. Hints open one at a time, from a nudge to nearly the answer. */
export function Goals({ goals, done, onHint }: { goals: Goal[]; done: string[]; onHint: () => void }) {
  const [open, setOpen] = useState<Record<string, number>>({});
  return (
    <ol className="space-y-3">
      {goals.map((g) => {
        const met = done.includes(g.id);
        const shown = open[g.id] ?? 0;
        return (
          <li key={g.id} className="flex gap-3">
            <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-sm border-2 ${met ? 'border-ok bg-ok-soft text-ok' : 'border-line-strong'}`}>{met && <Icon name="check" size={14} />}</span>
            <div className="min-w-0">
              <p className={met ? 'text-text-2' : ''}><span className="sr-only">{met ? 'Done: ' : 'To do: '}</span><RichText>{g.text}</RichText></p>
              {!met && g.hints.slice(0, shown).map((h) => <p key={h} className="mt-1.5 border-l-0 text-[0.95rem] text-text-2"><Icon name="hint" size={16} className="mr-1.5 mb-0.5 inline text-signal" /><RichText>{h}</RichText></p>)}
              {!met && shown < 3 && <button type="button" className="mt-1 text-[0.95rem] text-signal underline underline-offset-4" onClick={() => { setOpen({ ...open, [g.id]: shown + 1 }); onHint(); }}>{shown ? 'Another hint' : 'Give me a hint'}</button>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/** A box for a typed answer. It says plainly whether the answer was right. */
export function AnswerBox({ label, accept, done, onRight }: { label: string; accept: RegExp; done: boolean; onRight: () => void }) {
  const id = useId();
  const [text, setText] = useState('');
  const [wrong, setWrong] = useState(false);
  const check = () => { if (accept.test(text.trim())) onRight(); else setWrong(true); };
  if (done) return <p className="flex gap-2 text-ok"><Icon name="check" className="mt-0.5" /><span className="text-text-2">{label}</span></p>;
  return (
    <form onSubmit={(e) => { e.preventDefault(); check(); }}>
      <label htmlFor={id} className="mb-1.5 block"><RichText>{label}</RichText></label>
      <div className="flex gap-2">
        <input id={id} value={text} onChange={(e) => { setText(e.target.value); setWrong(false); }} className="field font-mono" autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="btn" disabled={!text.trim()}>Check</button>
      </div>
      <p role="status" className="mt-1 min-h-6 text-hostile">{wrong && 'Not that one. Look again.'}</p>
    </form>
  );
}

/** The questions beside a list of recorded things. `picked` is the row that is open now. */
export function Findings({ tasks, done, picked, what, meet }: { tasks: Finding[]; done: string[]; picked: number | null; what: string; meet: (goal: string) => void }) {
  const [wrong, setWrong] = useState<string | null>(null);
  const id = useId();
  return (
    <div className="space-y-4 px-5 py-4">
      <h4 className="text-lg">Your findings</h4>
      {tasks.map((t) => {
        const met = done.includes(t.goal);
        if (t.kind === 'answer') return <AnswerBox key={t.goal} label={t.prompt} accept={t.accept} done={met} onRight={() => meet(t.goal)} />;
        return (
          <div key={t.goal}>
            <p id={`${id}${t.goal}`} className={met ? 'flex gap-2 text-text-2' : ''}>{met && <Icon name="check" className="mt-0.5 text-ok" />}<span><RichText>{t.prompt}</RichText></span></p>
            {!met && t.kind === 'select' && <><button type="button" className="btn mt-2" aria-describedby={`${id}${t.goal}`} disabled={picked === null} onClick={() => { if (t.accept.includes(picked!)) { setWrong(null); meet(t.goal); } else setWrong(t.goal); }}>{picked === null ? `Choose ${what === 'event' ? 'an' : 'a'} ${what} first` : `Use ${what} ${picked}`}</button><p role="status" className="min-h-6 text-hostile">{wrong === t.goal && `Not that ${what}. Look again.`}</p></>}
          </div>
        );
      })}
    </div>
  );
}
/** A filter goal is met when the list shows exactly the rows that belong to it. */
export const meetsFilter = (tasks: Finding[], shown: number[]) => tasks.filter((t) => t.kind === 'filter' && t.shows.length === shown.length && t.shows.every((n) => shown.includes(n))).map((t) => t.goal);

/** Moves through a list of rows with the arrow keys. */
export const nextRow = <T,>(rows: T[], at: number, key: string): T | undefined => (key === 'ArrowDown' || key === 'ArrowUp' ? rows[Math.min(rows.length - 1, Math.max(0, at + (key === 'ArrowDown' ? 1 : -1)))] : undefined);

const rules = {
  python: /(#[^\n]*)|("""[\s\S]*?"""|f?"(?:[^"\\\n]|\\.)*"?|f?'(?:[^'\\\n]|\\.)*'?)|\b(and|as|break|continue|def|elif|else|except|False|finally|for|from|if|import|in|is|lambda|None|not|or|pass|raise|return|True|try|while|with)\b|\b(\d+)\b/g,
  bash: /((?:^|(?<=\s))#[^\n]*)|("(?:[^"\\]|\\.)*"?|'[^']*'?)|\b(if|then|elif|else|fi|for|while|until|do|done|in|exit|return|read|echo|local|export|set)\b|(\$\{[^}]*\}|\$[A-Za-z_]\w*|\$[0-9#@?])/gm,
  kql: /(\/\/[^\n]*)|("(?:[^"\\\n]|\\.)*"?|'(?:[^'\\\n]|\\.)*'?)|\b(where|project|extend|summarize|by|sort|order|top|take|limit|distinct|count|and|or|in|has|contains|startswith|endswith|between|asc|desc)\b|\b(\d+[dhms]?)\b/g,
  sql: /(--[^\n]*)|('(?:[^']|'')*'?)|\b(SELECT|FROM|WHERE|AND|OR|UNION|LIMIT|ORDER|BY)\b|\b(\d+)\b/gi,
};
const tones = ['text-text-3', 'text-ok', 'text-signal', 'text-friendly'];

export function Colour({ text, lang }: { text: string; lang: keyof typeof rules }): ReactNode {
  const out: ReactNode[] = [];
  let at = 0;
  for (const m of text.matchAll(rules[lang])) {
    const kind = [1, 2, 3, 4].find((k) => m[k] !== undefined);
    if (!kind) continue;
    out.push(text.slice(at, m.index), <span key={m.index} className={tones[kind - 1]}>{m[0]}</span>);
    at = m.index + m[0].length;
  }
  return [...out, text.slice(at)];
}

/** A small code editor: colours, indenting, and a run shortcut. Escape, then Tab, leaves it. */
export function Editor({ value, onChange, onRun, label, lang, rows = 10 }: { value: string; onChange: (v: string) => void; onRun: () => void; label: string; lang: keyof typeof rules; rows?: number }) {
  const back = useRef<HTMLPreElement>(null);
  const leaving = useRef(false);
  const help = useId();
  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    const box = e.currentTarget;
    const { selectionStart: a, selectionEnd: b } = box;
    const insert = (text: string) => { e.preventDefault(); box.setRangeText(text, a, b, 'end'); onChange(box.value); };
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey || e.shiftKey)) { e.preventDefault(); onRun(); }
    else if (e.key === 'Escape') leaving.current = true;
    else if (e.key === 'Tab' && !leaving.current && !e.shiftKey) insert(lang === 'bash' ? '  ' : '    ');
    else if (e.key === 'Enter' && (lang === 'python' || lang === 'bash')) {
      const line = value.slice(value.lastIndexOf('\n', a - 1) + 1, a);
      insert(`\n${/^\s*/.exec(line)![0]}${lang === 'python' ? (/:\s*$/.test(line) ? '    ' : '') : /\b(then|do|else|\{)\s*$/.test(line) ? '  ' : ''}`);
    } else if (e.key !== 'Tab') leaving.current = false;
  };
  const shape = 'm-0 w-full whitespace-pre overflow-auto p-3 font-mono text-[0.9rem] leading-[1.6] [tab-size:4]';
  return (
    <div>
      <div className="relative rounded-sm border border-line-strong bg-ink-0 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-signal">
        <pre ref={back} aria-hidden="true" className={`${shape} pointer-events-none absolute inset-0 overflow-hidden`}><Colour text={value} lang={lang} />{'\n'}</pre>
        <textarea value={value} rows={rows} aria-label={label} aria-describedby={help} spellCheck={false} autoCapitalize="off" autoCorrect="off" wrap="off"
          onChange={(e) => onChange(e.target.value)} onKeyDown={onKey}
          onScroll={(e) => { if (back.current) { back.current.scrollTop = e.currentTarget.scrollTop; back.current.scrollLeft = e.currentTarget.scrollLeft; } }}
          className={`${shape} relative block resize-y bg-transparent text-transparent caret-[var(--text)] outline-none selection:bg-signal-fill/40 selection:text-transparent`} />
      </div>
      <p id={help} className="mt-1 text-sm text-text-3">Shift + Enter runs it. To leave the editor with the keyboard, press Escape and then Tab.</p>
    </div>
  );
}
