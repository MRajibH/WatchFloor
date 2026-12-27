'use client';

import { useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { useStarted } from '@/lib/use-started';

type Claim = { text: string; wrong?: boolean; why: string };

/** An AI answer with a mistake in it. The learner has to find it, as they will at work. */
export function CheckTheAI({ asked, claims }: { asked: string; claims: Claim[] }) {
  const [picked, setPicked] = useState<number[]>([]);
  const [shown, setShown] = useState(false);
  const started = useStarted();
  const mistakes = claims.filter((c) => c.wrong).length;
  const allRight = claims.every((c, i) => Boolean(c.wrong) === picked.includes(i));
  const toggle = (i: number) => setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));

  return (
    <section aria-label="Check the AI's work" className="panel max-w-[74ch]">
      <div className="border-b border-line px-5 py-4">
        <h3 className="text-lg">Check the AI’s work</h3>
        <p className="mt-1 text-text-2">We asked an AI: “{asked}” Its answer has {mistakes === 1 ? 'one mistake' : `${mistakes} mistakes`}. Mark {mistakes === 1 ? 'the line' : 'the lines'} you would not accept.</p>
      </div>
      <ul className="divide-y divide-line">
        {claims.map((claim, i) => {
          const on = picked.includes(i);
          const right = Boolean(claim.wrong) === on;
          return (
            <li key={i}>
              <label className={`flex gap-3 px-5 py-3.5 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-signal ${on ? 'bg-ink-2' : ''}`}>
                <input type="checkbox" className="mt-1.5 size-4 shrink-0 accent-[var(--signal-fill)]" checked={on} disabled={shown || !started} onChange={() => toggle(i)} />
                <span>
                  <RichText>{claim.text}</RichText>
                  {shown && (
                    <span className={`mt-1.5 flex gap-2 text-[0.97rem] ${right ? 'text-ok' : 'text-hostile'}`}>
                      <Icon name={right ? 'check' : 'cross'} size={18} className="mt-0.5" />
                      <span><span className="font-semibold">{claim.wrong ? 'This is wrong. ' : 'This is correct. '}</span><span className="text-text-2"><RichText>{claim.why}</RichText></span></span>
                    </span>
                  )}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-4 border-t border-line px-5 py-4">
        {shown
          ? <button type="button" className="btn" onClick={() => { setShown(false); setPicked([]); }}><Icon name="restart" size={18} />Try again</button>
          : <button type="button" className="btn btn-go" disabled={!picked.length} onClick={() => setShown(true)}>Check my answer</button>}
        <p role="status">{shown && (allRight ? 'You caught it.' : 'Not quite. Read the notes above.')}</p>
      </div>
    </section>
  );
}
