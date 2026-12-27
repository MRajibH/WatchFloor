'use client';

import { type FormEvent, type KeyboardEvent, useMemo, useState } from 'react';
import type { EventLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { EventFilterError, type EventQuery, filterEvents } from '@/lib/engines/events';
import { type EngineProps, Findings, meetsFilter, nextRow } from '../shared';

const empty: EventQuery = { log: '', ids: '', text: '', audit: '' };
const short = (log: string) => log.replace('Microsoft-Windows-PowerShell/Operational', 'PowerShell');

/** Event Viewer, with the parts an analyst uses: a filter, a list, and the details of one event. */
export default function EventEngine({ lab, done, meet }: EngineProps<EventLab>) {
  const [events] = useState(lab.events);
  const [draft, setDraft] = useState(empty);
  const [query, setQuery] = useState(empty);
  const [problem, setProblem] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const shown = useMemo(() => filterEvents(events, query), [events, query]);
  const logs = useMemo(() => [...new Set(events.map((e) => e.log))], [events]);
  const event = events.find((e) => e.no === picked);

  const apply = (q: EventQuery) => {
    try {
      const list = filterEvents(events, q).map((e) => e.no);
      setQuery(q);
      setProblem('');
      if (list.length < events.length) meetsFilter(lab.tasks, list).forEach(meet);
    } catch (e) {
      if (!(e instanceof EventFilterError)) throw e;
      setProblem(e.message);
    }
  };
  const change = (part: Partial<EventQuery>, now = false) => { const q = { ...draft, ...part }; setDraft(q); if (now) apply(q); };
  const onKey = (e: KeyboardEvent) => {
    const next = nextRow(shown, shown.findIndex((x) => x.no === picked), e.key);
    if (next) { e.preventDefault(); setPicked(next.no); document.getElementById(`${lab.id}-e${next.no}`)?.focus(); }
  };
  const label = 'mb-1 block text-[0.92rem] text-text-2';

  return (
    <div>
      <p className="max-w-[70ch] px-5 pt-5 pb-4">{lab.intro}</p>
      <form className="border-t border-line px-5 py-4" onSubmit={(e: FormEvent) => { e.preventDefault(); apply(draft); }}>
        <div className="flex flex-wrap items-end gap-3">
          {logs.length > 1 && <div className="basis-40 max-sm:grow"><label htmlFor={`${lab.id}-log`} className={label}>Log</label><select id={`${lab.id}-log`} className="field" value={draft.log} onChange={(e) => change({ log: e.target.value }, true)}><option value="">All logs</option>{logs.map((l) => <option key={l} value={l}>{short(l)}</option>)}</select></div>}
          <div className="grow basis-40"><label htmlFor={`${lab.id}-ids`} className={label}>Event IDs</label><input id={`${lab.id}-ids`} className={`field font-mono text-[0.92rem] ${problem ? 'border-hostile' : ''}`} value={draft.ids} onChange={(e) => change({ ids: e.target.value })} placeholder="4624, 4720-4735" autoComplete="off" /></div>
          <div className="grow basis-48"><label htmlFor={`${lab.id}-text`} className={label}>Contains the words</label><input id={`${lab.id}-text`} className="field font-mono text-[0.92rem]" value={draft.text} onChange={(e) => change({ text: e.target.value })} autoComplete="off" autoCapitalize="off" spellCheck={false} /></div>
          <div className="basis-36 max-sm:grow"><label htmlFor={`${lab.id}-audit`} className={label}>Keywords</label><select id={`${lab.id}-audit`} className="field" value={draft.audit} onChange={(e) => change({ audit: e.target.value as EventQuery['audit'] }, true)}><option value="">All</option><option value="Success">Audit Success</option><option value="Failure">Audit Failure</option></select></div>
          <button type="submit" className="btn">Filter</button>
          <button type="button" className="btn btn-quiet" onClick={() => { setDraft(empty); apply(empty); }}>Clear</button>
        </div>
        <p role="status" className={`mt-2 text-sm ${problem ? 'text-hostile' : 'text-text-3'}`}>{problem || `${lab.from}: ${shown.length} of ${events.length} events, oldest first`}</p>
      </form>
      <div className="max-h-96 overflow-auto border-y border-line bg-ink-0" onKeyDown={onKey} data-keys>
        <table className="w-full min-w-[46rem] border-collapse font-mono text-[0.83rem]">
          <thead className="sticky top-0 bg-ink-2 text-left"><tr>{['Keywords', 'Time', 'Event ID', 'Log', 'Task Category', 'What happened'].map((h) => <th key={h} className="px-3 py-1.5 font-medium whitespace-nowrap">{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((e) => (
              <tr key={e.no} aria-selected={e.no === picked} onClick={() => setPicked(e.no)} className={`cursor-pointer ${e.no === picked ? 'bg-signal-soft' : 'hover:bg-ink-1'}`}>
                <td className={`px-3 py-1 whitespace-nowrap ${e.audit === 'Failure' ? 'text-hostile' : 'text-text-2'}`}>{e.audit === 'Failure' && <Icon name="lock" size={14} className="mr-1.5 inline" />}{e.audit ? `Audit ${e.audit}` : e.level}</td>
                <td className="px-3 py-1 whitespace-nowrap">{e.time.slice(11)}</td><td className="px-3 py-1"><button type="button" id={`${lab.id}-e${e.no}`} aria-label={`Open event ${e.no}, ID ${e.id}`} onFocus={() => setPicked(e.no)}>{e.id}</button></td>
                <td className="px-3 py-1 text-text-2">{short(e.log)}</td><td className="px-3 py-1 whitespace-nowrap text-text-2">{e.task}</td><td className="px-3 py-1 whitespace-nowrap">{e.title.split('\n')[0]!.replace(/:$/, '')}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="p-5 text-text-2">No events match this filter.</p>}
      </div>
      <div className="grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 border-line px-5 py-4 max-lg:border-b lg:border-r" aria-live="polite">
          <h4 className="mb-2 text-lg">{event ? `Event ${event.id}, record ${event.no}` : 'One event in detail'}</h4>
          {event ? (
            <div className="font-mono text-[0.86rem]">
              <pre className="mb-3 whitespace-pre-wrap [overflow-wrap:anywhere]">{event.title}</pre>
              {event.fields.map(([head, rows], i) => (
                <div key={head + i} className="mb-2.5">
                  {head && <p className="font-medium">{head}</p>}
                  <dl className="grid grid-cols-[minmax(8rem,auto)_minmax(0,1fr)] gap-x-4 sm:pl-4">{rows.map(([k, v]) => <div key={k} className="contents"><dt className="text-text-3">{k}</dt><dd className="[overflow-wrap:anywhere]">{v || '-'}</dd></div>)}</dl>
                </div>
              ))}
              <p className="mt-3 border-t border-line pt-2 text-text-3">{event.time} · {event.source} · {event.computer}</p>
            </div>
          ) : <p className="text-text-3">Choose an event in the list to read it.</p>}
        </div>
        <Findings tasks={lab.tasks} done={done} picked={picked} what="event" meet={meet} />
      </div>
    </div>
  );
}
