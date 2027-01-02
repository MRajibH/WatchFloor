'use client';

import { useId, useState } from 'react';
import type { Flaw, PatchLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { type Deadline, type SortBy, deadline, deadlines, lookForTraces, percent, severity, sortFlaws } from '@/lib/engines/patch';
import type { EngineProps } from '../shared';

const questions = [['exploited', 'Used in attacks'], ['exposed', 'Reachable from the internet'], ['automatable', 'Can be automated'], ['total', 'Full control']] as const;
const orders: [SortBy, string][] = [['id', 'Number'], ['cvss', 'CVSS'], ['epss', 'EPSS']];

/** Give every flaw a deadline, then defend the order in writing. */
export default function PatchEngine({ lab, done, meet }: EngineProps<PatchLab>) {
  const [all, now, plan, choice, memo] = lab.goals.map((g) => g.id);
  const noteId = useId();
  const [by, setBy] = useState<SortBy>('id');
  const [given, setGiven] = useState<Record<string, Deadline>>({});
  const [checked, setChecked] = useState<Record<string, Deadline> | null>(null);
  const [option, setOption] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [compared, setCompared] = useState(false);
  const right = (f: Flaw) => checked?.[f.id] === deadline(f);
  const placed = Object.keys(given).length;
  const passed = lab.memo.checks.map((c) => c.test.test(note));
  const chosen = lab.question.options.find((o) => o.id === option);

  const give = (id: string, d: Deadline) => {
    const next = { ...given, [id]: d };
    setGiven(next);
    if (Object.keys(next).length === lab.flaws.length) meet(all!);
  };
  const check = () => {
    setChecked(given);
    if (lab.flaws.every((f) => (given[f.id] === 'now') === (deadline(f) === 'now'))) meet(now!);
    if (lab.flaws.every((f) => given[f.id] === deadline(f))) meet(plan!);
  };

  return (
    <div>
      <p className="max-w-[72ch] px-5 pt-4"><RichText>{lab.intro}</RichText></p>
      <div className="mx-5 my-4 max-w-[72ch] rounded-sm border border-line bg-ink-0 p-4">
        <p className="mb-1.5 font-semibold">The rule at Lanternfish</p>
        <ul className="space-y-1 text-text-2">
          <li><span className="font-medium text-text">3 days:</span> full control, and either already used in attacks, or both reachable from the internet and easy to automate.</li>
          <li><span className="font-medium text-text">14 days:</span> anything else that is used in attacks. Also anything reachable from the internet that can be automated or gives full control.</li>
          <li><span className="font-medium text-text">60 days:</span> one or more times “yes”, but none of the cases above.</li>
          <li><span className="font-medium text-text">Next upgrade:</span> four times “no”.</li>
        </ul>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-5 py-3" role="group" aria-label="Order of the list">
        <span className="text-text-2">Order by</span>
        {orders.map(([id, label]) => <button key={id} type="button" aria-pressed={by === id} onClick={() => setBy(id)} className={`btn ${by === id ? 'border-signal bg-signal-soft' : ''}`}>{label}</button>)}
      </div>
      <ol className="divide-y divide-line border-y border-line">
        {sortFlaws(lab.flaws, by).map((f) => (
          <li key={f.id} className="grid gap-x-6 gap-y-3 px-5 py-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
            <div className="min-w-0">
              <p className="font-mono text-sm text-text-3">{f.id}</p>
              <p className="font-medium">{f.system}</p>
              <p className="text-text-2">{f.flaw}</p>
              <p className="mt-1.5 flex flex-wrap gap-x-5 font-mono text-[0.9rem]"><span>CVSS {f.cvss.toFixed(1)} <span className="text-text-3">{severity(f.cvss)}</span></span><span>EPSS {percent(f.epss)}</span></p>
            </div>
            <ul className="grid content-start gap-y-1 text-[0.95rem] sm:grid-cols-2 lg:grid-cols-1">
              {questions.map(([key, label]) => <li key={key} className={`flex items-center gap-2 ${f[key] ? '' : 'text-text-3'}`}><Icon name={f[key] ? 'alert' : 'arrow'} size={16} className={f[key] ? 'text-hostile' : ''} />{label}: <span className="font-medium">{f[key] ? 'yes' : 'no'}</span></li>)}
            </ul>
            <div className="lg:col-span-2">
              <div role="group" aria-label={`Deadline for ${f.id}`} className="flex flex-wrap gap-2">
                {deadlines.map((d) => <button key={d.id} type="button" aria-pressed={given[f.id] === d.id} onClick={() => give(f.id, d.id)} className={`btn ${given[f.id] === d.id ? 'border-signal bg-signal-soft' : ''}`}>{d.label}</button>)}
              </div>
              {checked && checked[f.id] === given[f.id] && (
                <p className="mt-2 flex gap-2 text-text-2"><Icon name={right(f) ? 'check' : 'cross'} size={18} className={`mt-1 ${right(f) ? 'text-ok' : 'text-hostile'}`} /><span>{right(f) ? <RichText>{`${f.why}${lookForTraces(f) ? ' Also look for traces: somebody may be inside already.' : ''}`}</RichText> : 'Not yet. Count the answers with “yes”, and read the rule from the top.'}</span></p>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap items-center gap-4 px-5 py-4">
        <button type="button" className="btn btn-go" disabled={placed < lab.flaws.length} onClick={check}>Check the plan</button>
        <p role="status">{placed < lab.flaws.length ? `${placed} of ${lab.flaws.length} have a deadline.` : checked && `${lab.flaws.filter(right).length} of ${lab.flaws.length} deadlines follow the rule.`}</p>
      </div>
      {(done.includes(plan!) || (checked && lab.flaws.every(right))) && (
        <div className="grid gap-x-8 gap-y-7 border-t border-line px-5 py-5 lg:grid-cols-2">
          <div>
            <h4 className="mb-3 text-lg"><RichText>{lab.question.prompt}</RichText></h4>
            <div className="space-y-2">{lab.question.options.map((o) => <button key={o.id} type="button" aria-pressed={option === o.id} onClick={() => { setOption(o.id); if (o.correct) meet(choice!); }} className={`btn w-full justify-start text-left ${option === o.id ? (o.correct ? 'border-ok bg-ok-soft' : 'border-hostile bg-hostile-soft') : ''}`}>{o.label}</button>)}</div>
            <p role="status" className="mt-2 min-h-12 text-text-2">{chosen && <RichText>{chosen.why}</RichText>}</p>
          </div>
          <div>
            <h4 className="mb-3 text-lg">Defend your order</h4>
            <label htmlFor={noteId} className="mb-2 block text-text-2">{lab.memo.prompt}</label>
            <textarea id={noteId} rows={6} className="field" value={note} onChange={(e) => { setNote(e.target.value); if (lab.memo.checks.every((c) => c.test.test(e.target.value))) meet(memo!); }} />
            <ul className="mt-2 space-y-1">{lab.memo.checks.map((c, i) => <li key={c.label} className={`flex items-center gap-2 text-[0.95rem] ${passed[i] ? 'text-ok' : 'text-text-3'}`}><Icon name={passed[i] ? 'check' : 'arrow'} size={16} />{c.label}<span className="sr-only">{passed[i] ? ' included' : ' missing'}</span></li>)}</ul>
            {(passed.every(Boolean) || done.includes(memo!)) && (compared ? <div className="mt-3 rounded-sm border border-line bg-ink-0 p-4"><p className="mb-1 font-semibold">How Priya might write it</p><p className="text-text-2">{lab.memo.example}</p></div> : <button type="button" className="btn mt-3" onClick={() => setCompared(true)}>Compare with Priya’s version</button>)}
          </div>
        </div>
      )}
    </div>
  );
}
