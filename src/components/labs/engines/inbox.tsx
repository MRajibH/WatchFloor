'use client';

import { useEffect, useRef, useState } from 'react';
import type { InboxLab, Message } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { type Judged, falseAlarms, inboxGoals, missed } from '@/lib/engines/inbox';
import type { EngineProps } from '../shared';

const kinds = { mail: 'Email', text: 'Text message', call: 'Phone call' };
const none: string[] = [];

/** Read a message, look behind what it shows, mark what is wrong with it, and only then decide. */
export default function InboxEngine({ lab, meet }: EngineProps<InboxLab>) {
  const [at, setAt] = useState(lab.messages[0]!.id);
  const [closer, setCloser] = useState<string[]>([]);
  const [marked, setMarked] = useState<Record<string, string[]>>({});
  const [judged, setJudged] = useState<Record<string, Judged>>({});
  const title = useRef<HTMLHeadingElement>(null);
  const moved = useRef<'list' | 'next' | null>(null);
  const m = lab.messages.find((x) => x.id === at)!;
  const marks = marked[m.id] ?? none;
  const result = judged[m.id];
  const next = lab.messages.find((x) => !judged[x.id] && x.id !== m.id);

  const open = (id: string, from: 'list' | 'next') => { moved.current = from; setAt(id); };
  // On a phone the message lies below the list, and the button for the next one lies below the message.
  useEffect(() => {
    if (moved.current === 'next') title.current?.focus();
    if (moved.current) title.current?.scrollIntoView({ block: 'nearest' });
    moved.current = null;
  }, [at]);

  const toggle = (id: string) => setMarked({ ...marked, [m.id]: marks.includes(id) ? marks.filter((x) => x !== id) : [...marks, id] });
  const decide = (verdict: string) => {
    const all = { ...judged, [m.id]: { verdict, marked: marks } };
    setJudged(all);
    for (const g of inboxGoals(lab, all)) meet(g);
  };

  return (
    <div>
      <p className="max-w-[72ch] px-5 py-4"><RichText>{lab.intro}</RichText></p>
      <div className="grid border-t border-line lg:grid-cols-[17rem_minmax(0,1fr)]">
        <ul aria-label="Messages" className="border-line max-lg:border-b lg:border-r">
          {lab.messages.map((x) => {
            const j = judged[x.id];
            return (
              <li key={x.id} className="border-b border-line last:border-b-0">
                <button type="button" aria-current={x.id === at} onClick={() => open(x.id, 'list')} className={`block w-full px-4 py-3 text-left ${x.id === at ? 'bg-signal-soft' : 'hover:bg-ink-2'}`}>
                  <span className="flex items-baseline justify-between gap-3"><span className="font-medium">{x.from}</span><span className="font-mono text-sm text-text-3">{x.time}</span></span>
                  <span className="flex items-center gap-2 text-[0.95rem] text-text-2"><span className="min-w-0 flex-1 truncate">{x.subject}</span>{j && <><Icon name={j.verdict === x.verdict ? 'check' : 'cross'} size={16} className={j.verdict === x.verdict ? 'text-ok' : 'text-hostile'} /><span className="sr-only">{j.verdict === x.verdict ? 'judged right' : 'judged wrong'}</span></>}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <div className="min-w-0 px-5 py-5">
          <p className="font-mono text-sm text-text-3">{kinds[m.kind]}, {m.time}, to {m.to}</p>
          <h4 ref={title} tabIndex={-1} className="mt-1 scroll-mt-20 text-xl outline-none">{m.subject}</h4>
          <div className="mt-3 max-w-[68ch] rounded-sm border border-line bg-ink-0 p-4 whitespace-pre-wrap">{m.body}</div>
          <h5 className="mt-5 mb-2 font-semibold">Look closer, and mark what is wrong</h5>
          <ul className="space-y-2">{m.clues.map((c) => <ClueRow key={c.id} clue={c} open={closer.includes(`${m.id}.${c.id}`)} onOpen={() => setCloser([...closer, `${m.id}.${c.id}`])} marked={(result?.marked ?? marks).includes(c.id)} onMark={() => toggle(c.id)} decided={Boolean(result)} />)}</ul>
          <div className="mt-5" role="group" aria-label="Your decision">
            {!result ? (
              <><p className="mb-2 font-semibold">Your decision</p><div className="flex flex-wrap gap-2">{lab.verdicts.map((v) => <button key={v.id} type="button" className="btn" onClick={() => decide(v.id)}>{v.label}</button>)}</div></>
            ) : <Outcome lab={lab} message={m} judged={result} />}
          </div>
          {result && next && <button type="button" className="btn btn-go mt-4" onClick={() => open(next.id, 'next')}>Next message</button>}
          {lab.messages.every((x) => judged[x.id]) && <Total lab={lab} judged={judged} />}
        </div>
      </div>
    </div>
  );
}

function ClueRow({ clue: c, open, onOpen, marked, onMark, decided }: { clue: Message['clues'][number]; open: boolean; onOpen: () => void; marked: boolean; onMark: () => void; decided: boolean }) {
  const right = c.sign === marked;
  const border = !decided ? (marked ? 'border-hostile bg-hostile-soft' : 'border-line') : c.key && !marked ? 'border-signal' : right || c.sign ? 'border-line' : 'border-hostile';
  return (
    <li className={`rounded-sm border px-3.5 py-2.5 ${border}`}>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="min-w-0 flex-1 basis-64">
          <p className="text-sm text-text-3">{c.label}</p>
          <p className="break-words">{c.text}</p>
          {c.closer && (open || decided ? <p className="mt-1 font-mono text-[0.9rem] break-all text-text-2">{c.closer}</p> : <button type="button" className="mt-0.5 text-[0.95rem] text-signal underline underline-offset-4" onClick={onOpen} aria-label={`Look closer: ${c.label}`}>Look closer</button>)}
        </div>
        {!decided && <label className="flex cursor-pointer items-center gap-2 py-1"><input type="checkbox" className="size-5 accent-[var(--hostile)]" checked={marked} onChange={onMark} aria-label={`Warning sign: ${c.label}`} />Warning sign</label>}
        {decided && <span className={`text-sm font-medium ${c.sign ? 'text-hostile' : 'text-ok'}`}>{c.sign ? 'Warning sign' : 'Harmless'}{c.sign && !marked ? ', not marked' : ''}{!c.sign && marked ? ', but you marked it' : ''}</span>}
      </div>
      {decided && <p className="mt-1.5 text-[0.95rem] text-text-2"><RichText>{c.why}</RichText></p>}
    </li>
  );
}

function Outcome({ lab, message: m, judged }: { lab: InboxLab; message: Message; judged: Judged }) {
  const right = judged.verdict === m.verdict;
  const label = lab.verdicts.find((v) => v.id === m.verdict)!.label;
  return (
    <div role="status" className={`flex gap-3 rounded-sm border p-4 ${right ? 'border-ok bg-ok-soft' : 'border-hostile bg-hostile-soft'}`}>
      <Icon name={right ? 'check' : 'cross'} className={`mt-0.5 ${right ? 'text-ok' : 'text-hostile'}`} />
      <p className="max-w-[64ch]"><span className="font-semibold">{right ? 'Right: ' : 'Better: '}{label}.</span> <RichText>{m.why}</RichText></p>
    </div>
  );
}

function Total({ lab, judged }: { lab: InboxLab; judged: Record<string, Judged> }) {
  const sum = (count: (m: Message) => number) => lab.messages.reduce((n, m) => n + count(m), 0);
  const right = sum((m) => (judged[m.id]!.verdict === m.verdict ? 1 : 0));
  const gone = sum((m) => missed(m, judged[m.id]!.marked).length);
  const wrong = sum((m) => falseAlarms(m, judged[m.id]!.marked).length);
  return (
    <p className="mt-5 max-w-[68ch] border-t border-line pt-4 text-text-2">
      {right} of {lab.messages.length} decisions were right. {gone ? `You missed ${gone} decisive ${gone === 1 ? 'sign' : 'signs'}.` : 'You found every decisive sign.'} {wrong ? `You marked ${wrong} harmless ${wrong === 1 ? 'thing' : 'things'}.` : 'You marked nothing harmless.'}{(gone > 0 || wrong > 0 || right < lab.passMark) && ' Start again when you are ready.'}
    </p>
  );
}
