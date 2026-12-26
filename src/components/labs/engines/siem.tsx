'use client';

import { useMemo, useState } from 'react';
import type { SiemLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { runKql, sameResult, show } from '@/lib/engines/kql/run';
import { KqlError, type Result } from '@/lib/engines/kql/types';
import { Colour, Editor, type EngineProps } from '../shared';

const LIMIT = 200;

export default function SiemEngine({ lab, done, meet }: EngineProps<SiemLab>) {
  const data = useMemo(() => lab.tables(), [lab]);
  const [at, setAt] = useState(() => Math.max(0, lab.tasks.findIndex((t) => !done.includes(t.goal))));
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [message, setMessage] = useState<{ text: string; good?: boolean } | null>(null);
  const [tries, setTries] = useState(0);
  const [answer, setAnswer] = useState(false);
  const task = lab.tasks[at]!;
  const query = drafts[at] ?? task.starter;

  const go = (i: number) => { setAt(i); setResult(null); setMessage(null); setTries(0); setAnswer(false); };
  const run = () => {
    setTries((t) => t + 1);
    try {
      const r = runKql(query, data);
      setResult(r);
      const good = sameResult(r, runKql(task.solution, data), task.ordered);
      if (good) meet(task.goal);
      setMessage(good ? { text: 'That answers the question.', good } : { text: 'The query works, but it does not answer the question yet.' });
    } catch (e) {
      if (!(e instanceof KqlError)) throw e;
      setResult(null);
      setMessage({ text: e.message });
    }
  };

  return (
    <div className="grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <div className="border-line px-5 py-5 max-lg:border-b lg:border-r">
        {Object.entries(data.tables).map(([name, t]) => (
          <details key={name} open className="mb-3">
            <summary className="font-mono font-medium">{name}</summary>
            <p className="my-1.5 text-[0.93rem] text-text-2">{t.about}</p>
            <dl className="space-y-1.5 text-[0.88rem]">{t.columns.map((c) => <div key={c.name}><dt className="font-mono">{c.name} <span className="text-text-3">{c.type}</span></dt>{c.about && <dd className="text-text-2">{c.about}</dd>}</div>)}</dl>
          </details>
        ))}
      </div>
      <div className="min-w-0 px-5 py-5">
        <p className="mb-4 max-w-[68ch]"><RichText>{lab.intro}</RichText></p>
        <div className="mb-4 flex flex-wrap gap-2">{lab.tasks.map((t, i) => <button key={t.goal} type="button" className={`btn ${i === at ? 'border-signal bg-signal-soft' : ''}`} aria-pressed={i === at} onClick={() => go(i)}>{done.includes(t.goal) && <Icon name="check" size={16} className="text-ok" />}Question {i + 1}</button>)}</div>
        <p className="mb-3 text-lg font-medium"><RichText>{task.prompt}</RichText></p>
        <Editor value={query} onChange={(v) => setDrafts({ ...drafts, [at]: v })} onRun={run} label="KQL query" lang="kql" rows={7} />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <button type="button" className="btn btn-go" onClick={run}><Icon name="play" size={18} />Run query</button>
          <p role="status" className={message?.good ? 'text-ok' : message && !result ? 'text-hostile' : 'text-text-2'}>{message?.text}{message?.good && at + 1 < lab.tasks.length && <button type="button" className="link ml-2" onClick={() => go(at + 1)}>Next question</button>}</p>
        </div>
        {tries >= 3 && !message?.good && (answer ? <pre tabIndex={0} aria-label="One solution" className="mt-3 overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.88rem]"><Colour text={task.solution} lang="kql" /></pre> : <button type="button" className="btn btn-quiet mt-1 -ml-4" onClick={() => setAnswer(true)}>Show one solution</button>)}
        {result && (
          <div className="mt-5">
            <p className="mb-1.5 font-mono text-sm text-text-2">{result.rows.length} {result.rows.length === 1 ? 'row' : 'rows'}{result.rows.length > LIMIT && `, showing the first ${LIMIT}`}</p>
            <div className="max-h-96 overflow-auto rounded-sm border border-line bg-ink-0" tabIndex={0} role="region" aria-label="Query result">
              <table className="w-full border-collapse font-mono text-[0.83rem]">
                <thead className="sticky top-0 bg-ink-2 text-left"><tr>{result.columns.map((c) => <th key={c.name} className="px-3 py-1.5 font-medium whitespace-nowrap">{c.name}</th>)}</tr></thead>
                <tbody>{result.rows.slice(0, LIMIT).map((r, i) => <tr key={i} className="border-t border-line">{r.map((v, j) => <td key={j} className="px-3 py-1 whitespace-nowrap">{show(v, result.columns[j]!.type)}</td>)}</tr>)}</tbody>
              </table>
              {!result.rows.length && <p className="p-4 text-text-2">No rows match.</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
