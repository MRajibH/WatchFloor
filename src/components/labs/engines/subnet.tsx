'use client';

import { useId, useState } from 'react';
import type { SubnetLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { isAnswer, makeQuestion, toBits } from '@/lib/engines/subnet';
import type { EngineProps } from '../shared';

export default function SubnetEngine({ lab, done, meet }: EngineProps<SubnetLab>) {
  const id = useId();
  const [round, setRound] = useState(() => Math.max(0, lab.rounds.findIndex((r) => !done.includes(r.goal))));
  const [seed, setSeed] = useState(() => Math.floor(Math.random() * 1e6));
  const [row, setRow] = useState(0);
  const [given, setGiven] = useState('');
  const [result, setResult] = useState<boolean | null>(null);
  const now = lab.rounds[round]!;
  const q = makeQuestion(now.kind, seed);
  const bits = toBits(q.ip);

  const answer = (text: string) => {
    if (result !== null) return;
    const right = isAnswer(q, text);
    setGiven(text);
    setResult(right);
    const next = right ? row + 1 : 0;
    setRow(next);
    if (next >= now.count) meet(now.goal);
  };
  const next = () => {
    if (row >= now.count && round + 1 < lab.rounds.length) { setRound(round + 1); setRow(0); }
    setSeed(seed + 1);
    setGiven('');
    setResult(null);
  };

  return (
    <div className="px-5 py-5">
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {lab.rounds.map((r, i) => <button key={r.goal} type="button" className={`btn ${i === round ? 'border-signal bg-signal-soft' : ''}`} aria-pressed={i === round} onClick={() => { setRound(i); setRow(0); setSeed(seed + 1); setGiven(''); setResult(null); }}>{['Count', 'Neighbours', 'Boundaries', 'Best fit'][['mask', 'same', 'range', 'fit'].indexOf(r.kind)]}{done.includes(r.goal) && ' (done)'}</button>)}
        <p className="ml-auto font-mono text-sm text-text-2">{Math.min(row, now.count)} of {now.count} in a row</p>
      </div>
      <p className="text-lg font-medium">{q.ask}</p>
      <div className="my-4 overflow-x-auto" aria-hidden="true">
        <div className="flex w-max gap-2 font-mono text-sm">{[0, 1, 2, 3].map((o) => <div key={o}><div className="flex">{[...bits.slice(o * 8, o * 8 + 8)].map((b, i) => { const fixed = o * 8 + i < q.prefix; return <span key={i} className={`grid h-8 w-[1.15rem] place-items-center border-b-2 ${fixed ? 'border-friendly bg-friendly-soft text-friendly' : 'border-signal bg-signal-soft text-signal'}`}>{b}</span>; })}</div><p className="mt-1 text-center text-text-2">{q.ip.split('.')[o]}</p></div>)}</div>
        <p className="mt-1 text-sm text-text-2"><span className="text-friendly">Fixed network bits: {q.prefix}</span>, <span className="text-signal">free device bits: {32 - q.prefix}</span></p>
      </div>
      {q.options
        ? <div className="flex flex-wrap gap-2">{q.options.map((o) => <button key={o} type="button" className={`btn min-w-20 ${given === o ? 'border-signal bg-signal-soft' : ''}`} disabled={result !== null} onClick={() => answer(o)}>{o}</button>)}</div>
        : <form className="flex max-w-sm gap-2" onSubmit={(e) => { e.preventDefault(); answer(given); }}><label htmlFor={id} className="sr-only">Your answer</label><input id={id} className="field font-mono" value={given} readOnly={result !== null} onChange={(e) => setGiven(e.target.value)} autoComplete="off" /><button type="submit" className="btn btn-go" disabled={!given.trim() || result !== null}>Check</button></form>}
      <div role="status" className="mt-4">
        {result !== null && (
          <div className="rounded-sm border border-line bg-ink-0 p-4">
            <p className={`mb-2 flex gap-2 font-semibold ${result ? 'text-ok' : 'text-hostile'}`}><Icon name={result ? 'check' : 'cross'} />{result ? 'Correct.' : `The answer is ${q.answer}. Your run starts again.`}</p>
            <ol className="list-decimal space-y-1 pl-5 text-text-2">{q.working.map((l) => <li key={l}>{l}</li>)}</ol>
            <button type="button" className="btn btn-go mt-4" onClick={next}>{row >= now.count && round + 1 < lab.rounds.length ? 'Next round' : 'Next question'}</button>
          </div>
        )}
      </div>
    </div>
  );
}
