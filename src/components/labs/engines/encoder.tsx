'use client';

import { useState } from 'react';
import type { EncoderLab, EncoderStep } from '@content/labs/types.ts';
import { DecodeError, decoders, stepNames } from '@/lib/engines/encode';
import type { EngineProps } from '../shared';

/** Peel one layer at a time until the text can be read. */
export default function EncoderEngine({ lab, done, meet }: EngineProps<EncoderLab>) {
  const first = Math.max(0, lab.puzzles.findIndex((p) => !done.includes(p.goal)));
  const [at, setAt] = useState(first);
  const [steps, setSteps] = useState<{ by: EncoderStep; text: string }[]>([]);
  const [problem, setProblem] = useState('');
  const puzzle = lab.puzzles[at]!;
  const text = steps.at(-1)?.text ?? puzzle.given;
  const solved = text === puzzle.answer;

  const apply = (by: EncoderStep) => {
    try {
      const next = decoders[by](text);
      setSteps([...steps, { by, text: next }]);
      setProblem('');
      if (next === puzzle.answer) meet(puzzle.goal);
    } catch (e) {
      if (!(e instanceof DecodeError)) throw e;
      setProblem(e.message);
    }
  };
  const open = (i: number) => { setAt(i); setSteps([]); setProblem(''); };
  const box = 'overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 font-mono text-[0.95rem] break-all';

  return (
    <div className="px-5 py-5">
      <div className="mb-4 flex flex-wrap gap-2">{lab.puzzles.map((p, i) => <button key={p.goal} type="button" className={`btn ${i === at ? 'border-signal bg-signal-soft' : ''}`} aria-pressed={i === at} onClick={() => open(i)}>Note {i + 1}{done.includes(p.goal) && ' (read)'}</button>)}</div>
      <p className="mb-2 text-text-2">{puzzle.from}</p>
      <p className={box}>{puzzle.given}</p>
      {steps.map((s, i) => <div key={i} className="mt-3"><p className="mb-1 text-sm text-text-3">After undoing {stepNames[s.by]}</p><p className={`${box} ${s.text === puzzle.answer ? 'border-ok bg-ok-soft' : ''}`}>{s.text}</p></div>)}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="mr-1 text-text-2">Undo:</span>
        {(Object.keys(stepNames) as EncoderStep[]).map((s) => <button key={s} type="button" className="btn" disabled={solved} onClick={() => apply(s)}>{stepNames[s]}</button>)}
        {steps.length > 0 && <button type="button" className="btn btn-quiet" onClick={() => { setSteps(steps.slice(0, -1)); setProblem(''); }}>Go back one step</button>}
      </div>
      <div role="status" className="mt-3 min-h-7">{problem && <p className="text-hostile">{problem}</p>}{solved && <p className="text-ok">You can read it. {at + 1 < lab.puzzles.length && <button type="button" className="link ml-1" onClick={() => open(at + 1)}>Open the next note</button>}</p>}</div>
    </div>
  );
}
