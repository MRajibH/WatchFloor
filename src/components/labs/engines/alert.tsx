'use client';

import { useId, useState } from 'react';
import type { AlertLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import type { EngineProps } from '../shared';

const severity = { Low: 'text-friendly', Medium: 'text-signal', High: 'text-hostile' };

function Step({ n, title }: { n: number; title: string }) {
  return <h4 className="mb-3 flex items-baseline gap-2.5 text-lg"><span className="font-mono text-sm text-signal">{n}</span>{title}</h4>;
}

/** Work one alert the way an analyst does: look, decide, act, write it down. */
export default function AlertEngine({ lab, done, meet }: EngineProps<AlertLab>) {
  const [look, evidence, decide, act, write] = lab.goals.map((g) => g.id);
  const noteId = useId();
  const [opened, setOpened] = useState<string[]>([]);
  const [showing, setShowing] = useState<string | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);
  const [action, setAction] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [compared, setCompared] = useState(false);
  const { alert } = lab;
  const useful = opened.filter((id) => lab.evidence.find((e) => e.id === id)!.matters).length;
  const ready = useful >= lab.needed;
  const current = lab.evidence.find((e) => e.id === showing);
  const right = (list: { id: string; correct: boolean }[], id: string | null) => list.find((x) => x.id === id)?.correct ?? false;
  const passed = lab.note.checks.map((c) => c.test.test(note));

  const open = (id: string) => {
    const next = opened.includes(id) ? opened : [...opened, id];
    setOpened(next);
    setShowing(id);
    meet(look!);
    if (next.filter((x) => lab.evidence.find((e) => e.id === x)!.matters).length >= lab.needed) meet(evidence!);
  };

  const choices = (list: AlertLab['verdicts'], chosen: string | null, choose: (id: string) => void) => (
    <div className="space-y-2">
      {list.map((v) => (
        <div key={v.id}>
          <button type="button" aria-pressed={chosen === v.id} onClick={() => choose(v.id)} className={`btn w-full justify-start text-left ${chosen === v.id ? (v.correct ? 'border-ok bg-ok-soft' : 'border-hostile bg-hostile-soft') : ''}`}>{v.label}</button>
          {chosen === v.id && <p role="status" className="mt-1.5 flex gap-2 text-text-2"><Icon name={v.correct ? 'check' : 'cross'} size={18} className={`mt-1 ${v.correct ? 'text-ok' : 'text-hostile'}`} /><span><RichText>{v.why}</RichText></span></p>}
        </div>
      ))}
    </div>
  );

  return (
    <div className="grid lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
      <div className="border-line max-lg:border-b lg:border-r">
        <div className="border-b border-line bg-ink-0 px-5 py-4">
          <p className="flex flex-wrap items-center gap-x-3 font-mono text-sm"><span className={`flex items-center gap-1.5 ${severity[alert.severity]}`}><Icon name="alert" size={16} />{alert.severity}</span><span className="text-text-3">{alert.id}</span><span className="text-text-3">{alert.time}</span></p>
          <h4 className="mt-1.5 text-xl">{alert.title}</h4>
          <p className="mt-1 text-text-2">{alert.rule}</p>
          <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1">{alert.facts.map(([k, v]) => <div key={k} className="contents"><dt className="text-text-3">{k}</dt><dd className="font-mono text-[0.93rem] break-words">{v}</dd></div>)}</dl>
        </div>
        <div className="px-5 py-5">
          <Step n={1} title="Look at the evidence" />
          <div className="flex flex-wrap gap-2">{lab.evidence.map((e) => <button key={e.id} type="button" aria-pressed={showing === e.id} onClick={() => open(e.id)} className={`btn ${showing === e.id ? 'border-signal bg-signal-soft' : ''}`}>{opened.includes(e.id) && <Icon name="check" size={16} />}{e.label}</button>)}</div>
          <div aria-live="polite" className="mt-4 min-h-40">
            {current ? <><pre className={`overflow-x-auto rounded-sm border border-line bg-ink-0 p-3.5 text-[0.86rem] leading-relaxed ${current.kind === 'note' || current.kind === 'profile' ? 'font-sans text-[0.97rem] whitespace-pre-wrap' : ''}`} tabIndex={0}>{current.body}</pre><p className="mt-2.5 text-text-2"><RichText>{current.why}</RichText></p></>
              : <p className="text-text-3">Open a piece of evidence to read it.</p>}
          </div>
        </div>
      </div>
      <div className="space-y-7 px-5 py-5">
        <div>
          <Step n={2} title="Decide" />
          {ready ? choices(lab.verdicts, verdict, (id) => { setVerdict(id); if (right(lab.verdicts, id)) meet(decide!); }) : <p className="text-text-3">Open at least {lab.needed} pieces of evidence that matter before you decide. You have {useful}.</p>}
        </div>
        {right(lab.verdicts, verdict) && <div><Step n={3} title="Act" />{choices(lab.actions, action, (id) => { setAction(id); if (right(lab.actions, id)) meet(act!); })}</div>}
        {right(lab.actions, action) && (
          <div>
            <Step n={4} title="Write it down" />
            <label htmlFor={noteId} className="mb-2 block text-text-2">{lab.note.prompt}</label>
            <textarea id={noteId} rows={5} className="field" value={note} onChange={(e) => { setNote(e.target.value); if (lab.note.checks.every((c) => c.test.test(e.target.value))) meet(write!); }} />
            <ul className="mt-2 space-y-1">{lab.note.checks.map((c, i) => <li key={c.label} className={`flex items-center gap-2 text-[0.95rem] ${passed[i] ? 'text-ok' : 'text-text-3'}`}><Icon name={passed[i] ? 'check' : 'arrow'} size={16} />{c.label}<span className="sr-only">{passed[i] ? ' included' : ' missing'}</span></li>)}</ul>
            {(passed.every(Boolean) || done.includes(write!)) && (compared ? <div className="mt-3 rounded-sm border border-line bg-ink-0 p-4"><p className="mb-1 font-semibold">How an experienced analyst might write it</p><p className="text-text-2">{lab.note.example}</p></div> : <button type="button" className="btn mt-3" onClick={() => setCompared(true)}>Compare with an experienced analyst</button>)}
          </div>
        )}
      </div>
    </div>
  );
}
