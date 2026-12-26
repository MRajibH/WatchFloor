'use client';

import { useState } from 'react';
import type { ChecklistLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import type { EngineProps } from '../shared';

/** Work done outside the page, on the learner's own accounts or computer. They tick it off themselves. */
export default function ChecklistEngine({ lab, done, meet }: EngineProps<ChecklistLab>) {
  const [open, setOpen] = useState(0);
  return (
    <div className="px-5 py-5">
      <p className="mb-4 max-w-[68ch]"><RichText>{lab.intro}</RichText></p>
      <div className="divide-y divide-line border-y border-line">
        {lab.items.map((item, i) => {
          const goal = lab.goals.find((g) => g.id === item.goal)!;
          const met = done.includes(item.goal);
          return (
            <div key={item.goal}>
              <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center gap-3 py-3.5 text-left font-medium">
                <Icon name={met ? 'check' : 'arrow'} className={met ? 'text-ok' : 'text-text-3'} /><span className="flex-1"><RichText>{goal.text}</RichText></span><Icon name="down" className={open === i ? 'rotate-180' : ''} />
              </button>
              {open === i && (
                <div className="pb-5 pl-8">
                  <ol className="mb-4 max-w-[64ch] list-decimal space-y-2 pl-5">{item.steps.map((s) => <li key={s}><RichText>{s}</RichText></li>)}</ol>
                  {met ? <p className="text-ok">You marked this as done.</p> : <button type="button" className="btn" onClick={() => { meet(item.goal); setOpen(i + 1); }}>{item.done}</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
