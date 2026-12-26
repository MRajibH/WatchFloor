'use client';

import { useEffect, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';

type Item = { id: string; module: string; lesson: string; q: string; a: string; points: string[] };
const LIMIT = 90;

export function InterviewTool({ items }: { items: Item[] }) {
  const [module, setModule] = useState('all');
  const pool = module === 'all' ? items : items.filter((i) => i.module === module);
  const [current, setCurrent] = useState<Item | null>(null);
  const [phase, setPhase] = useState<'ask' | 'talk' | 'compare'>('ask');
  const [left, setLeft] = useState(LIMIT);
  const [met, setMet] = useState<string[]>([]);

  useEffect(() => {
    if (phase !== 'talk' || left === 0) return;
    const timer = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(timer);
  }, [phase, left]);

  const next = () => { const others = pool.filter((i) => i.id !== current?.id); setCurrent(others[Math.floor(Math.random() * others.length)] ?? pool[0]!); setPhase('ask'); setLeft(LIMIT); setMet([]); };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end gap-3">
        <div><label htmlFor="mod" className="mb-1 block font-medium">Questions from</label><select id="mod" className="field min-w-56" value={module} onChange={(e) => { setModule(e.target.value); setCurrent(null); }}><option value="all">All modules</option>{[...new Set(items.map((i) => i.module))].map((m) => <option key={m}>{m}</option>)}</select></div>
        <button type="button" className={`btn ${current ? '' : 'btn-go'}`} onClick={next}>{current ? 'Another question' : 'Ask me something'}</button>
      </div>
      {current && (
        <div className="panel" key={current.id}>
          <div className="px-6 py-7"><p className="text-text-2">The interviewer asks:</p><p className="mt-1.5 max-w-[34ch] font-display text-[1.7rem] leading-tight font-semibold">“{current.q}”</p></div>
          <div className="border-t border-line px-6 py-5">
            {phase === 'ask' && <><p className="mb-4 max-w-[60ch] text-text-2">Think for a moment, and then answer aloud. Speaking is harder than thinking, and that is why it helps.</p><button type="button" className="btn btn-go" onClick={() => setPhase('talk')}><Icon name="clock" size={18} />Start talking</button></>}
            {phase === 'talk' && <div className="flex flex-wrap items-center gap-5"><p className="font-mono text-4xl" role="timer">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p><button type="button" className="btn btn-go" onClick={() => setPhase('compare')}>I am finished</button>{left === 0 && <p className="text-signal">A good moment to come to an end.</p>}</div>}
            {phase === 'compare' && (
              <div className="grid gap-8 lg:grid-cols-2">
                <div><h2 className="mb-2 text-lg">Did you say these?</h2><ul className="space-y-1">{current.points.map((p) => <li key={p}><label className="flex gap-3 py-1"><input type="checkbox" className="mt-1.5 size-4 shrink-0 accent-[var(--signal-fill)]" checked={met.includes(p)} onChange={() => setMet(met.includes(p) ? met.filter((x) => x !== p) : [...met, p])} /><span><RichText>{p}</RichText></span></label></li>)}</ul><p role="status" className="mt-3 text-text-2">{met.length === current.points.length ? 'Strong answer. Try it again tomorrow without notes.' : `${met.length} of ${current.points.length}. Say it once more, with the points you missed.`}</p></div>
                <div><h2 className="mb-2 text-lg">One strong answer</h2><p className="text-text-2"><RichText>{current.a}</RichText></p></div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
