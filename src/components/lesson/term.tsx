'use client';

import { type ReactNode, useId, useRef, useState } from 'react';
import { type TermId, glossary } from '@content/glossary.ts';

/** A word with its meaning one tap, hover, or Tab key away. */
export function Term({ id, children }: { id: TermId; children: ReactNode }) {
  const tip = useId();
  const box = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState<'left' | 'right'>('left');
  const entry = glossary[id] as { term: string; means: string; full?: string };

  const show = () => {
    const at = box.current?.getBoundingClientRect();
    if (at) setSide(at.left > innerWidth / 2 ? 'right' : 'left');
    setOpen(true);
  };

  return (
    <span ref={box} className="relative inline" onPointerEnter={(e) => e.pointerType === 'mouse' && show()} onPointerLeave={() => setOpen(false)}>
      <button type="button" aria-describedby={open ? tip : undefined} onFocus={show} onBlur={() => setOpen(false)} onClick={show}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}
        className="inline cursor-help text-left underline decoration-signal decoration-dotted decoration-2 underline-offset-[5px] [font:inherit]">
        {children}
      </button>
      {open && (
        <span id={tip} role="tooltip" className={`absolute top-full z-20 mt-1.5 block w-72 max-w-[78vw] rounded-md border border-line-strong bg-ink-2 px-3.5 py-3 text-[0.95rem] leading-normal font-normal text-text ${side === 'left' ? 'left-0' : 'right-0'}`}>
          <strong className="font-semibold">{entry.term}</strong>
          {entry.full && <span className="text-text-3"> ({entry.full})</span>}
          <span className="mt-1 block text-text-2">{entry.means}</span>
        </span>
      )}
    </span>
  );
}
