'use client';

import { useState } from 'react';
import type { SortLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { random } from '@/lib/engines/random';
import type { EngineProps } from '../shared';

export default function SortEngine({ lab, meet }: EngineProps<SortLab>) {
  return lab.mode === 'order' ? <Order lab={lab} meet={meet} /> : <Groups lab={lab} meet={meet} />;
}

type Props = Pick<EngineProps<SortLab>, 'lab' | 'meet'>;

/** Goals: the first is met by sorting everything, the second by a good first try. */
function Groups({ lab, meet }: Props) {
  const [order] = useState(() => random(lab.id.length * 97 + 5).shuffle(lab.items));
  const [answers, setAnswers] = useState<{ id: string; given: string }[]>([]);
  const at = answers.length;
  const last = answers.at(-1);
  const lastItem = last && lab.items.find((x) => x.id === last.id)!;
  const current = order[at];
  const right = answers.filter((a) => lab.items.find((x) => x.id === a.id)!.answer === a.given).length;
  const label = (id?: string) => lab.groups!.find((g) => g.id === id)?.label ?? '';

  const choose = (given: string) => {
    if (!current) return;
    const next = [...answers, { id: current.id, given }];
    setAnswers(next);
    if (next.length < order.length) return;
    const good = next.filter((a) => lab.items.find((x) => x.id === a.id)!.answer === a.given).length;
    meet(lab.goals[0]!.id);
    if (good >= lab.passMark && lab.goals[1]) meet(lab.goals[1].id);
  };

  return (
    <div className="px-5 py-5">
      <p className="mb-4 max-w-[68ch]">{lab.prompt}</p>
      {current ? (
        <div className="rounded-md border border-line-strong bg-ink-0 p-5">
          <p className="font-mono text-sm text-text-3">{at + 1} of {order.length}</p>
          <p className="mt-2 mb-5 min-h-14 max-w-[58ch] text-lg leading-snug"><RichText>{current.text}</RichText></p>
          <div className="flex flex-wrap gap-2">{lab.groups!.map((g) => <button key={g.id} type="button" className="btn" onClick={() => choose(g.id)}>{g.label}</button>)}</div>
        </div>
      ) : <p className="rounded-md border border-line-strong bg-ink-0 p-5 text-lg">{right} of {order.length} right the first time.{right < lab.passMark && ` You need ${lab.passMark} for the second goal. Start again when you are ready.`}</p>}
      <div aria-live="polite" className="mt-4 min-h-20">
        {last && lastItem && (
          <div className={`flex gap-3 ${lastItem.answer === last.given ? 'text-ok' : 'text-hostile'}`}>
            <Icon name={lastItem.answer === last.given ? 'check' : 'cross'} className="mt-0.5" />
            <p className="max-w-[64ch] text-text-2"><span className="font-semibold text-text">{lastItem.answer === last.given ? 'Right' : `The answer is “${label(lastItem.answer)}”`}: <RichText>{lastItem.text}</RichText></span> <RichText>{lastItem.why}</RichText></p>
          </div>
        )}
      </div>
    </div>
  );
}

function Order({ lab, meet }: Props) {
  const [list, setList] = useState(() => {
    const mixed = random(lab.id.length * 31 + 7).shuffle(lab.items);
    return mixed.every((x, i) => x.id === lab.items[i]!.id) ? [...mixed].reverse() : mixed;
  });
  const [checked, setChecked] = useState(false);
  const right = (i: number) => list[i]!.id === lab.items[i]!.id;
  const all = list.every((_, i) => right(i));
  const move = (i: number, by: number) => {
    const next = [...list];
    [next[i], next[i + by]] = [next[i + by]!, next[i]!];
    setList(next);
    setChecked(false);
  };
  const check = () => { setChecked(true); if (all) lab.goals.forEach((g) => meet(g.id)); };
  return (
    <div className="px-5 py-5">
      <p className="mb-4 max-w-[68ch]">{lab.prompt}</p>
      <ol className="space-y-2">
        {list.map((x, i) => (
          <li key={x.id} className={`flex items-center gap-3 rounded-sm border bg-ink-0 py-2 pr-2 pl-4 ${checked ? (right(i) ? 'border-ok' : 'border-hostile') : 'border-line-strong'}`}>
            <span className="w-5 font-mono text-text-3">{i + 1}</span>
            <span className="min-w-0 flex-1 py-1"><RichText>{x.text}</RichText>{checked && all && <span className="block text-[0.95rem] text-text-2"><RichText>{x.why}</RichText></span>}</span>
            {checked && <Icon name={right(i) ? 'check' : 'cross'} className={right(i) ? 'text-ok' : 'text-hostile'} />}
            <button type="button" className="btn btn-icon btn-quiet" disabled={i === 0} onClick={() => move(i, -1)} aria-label={`Move "${x.text}" up`}><Icon name="down" className="rotate-180" /></button>
            <button type="button" className="btn btn-icon btn-quiet" disabled={i === list.length - 1} onClick={() => move(i, 1)} aria-label={`Move "${x.text}" down`}><Icon name="down" /></button>
          </li>
        ))}
      </ol>
      <div className="mt-4 flex items-center gap-4">
        <button type="button" className="btn btn-go" onClick={check}>Check the order</button>
        <p role="status">{checked && (all ? 'That is the right order.' : `${list.filter((_, i) => right(i)).length} of ${list.length} are in the right place.`)}</p>
      </div>
    </div>
  );
}
