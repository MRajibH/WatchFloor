'use client';

import { type KeyboardEvent, useMemo, useState } from 'react';
import type { PacketLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { FilterError, compileFilter } from '@/lib/engines/packets';
import { AnswerBox, type EngineProps } from '../shared';

const tone: Record<string, string> = { DNS: 'text-friendly', ARP: 'text-signal', HTTP: 'text-ok', TLS: 'text-ok', ICMP: 'text-signal' };

export default function PacketEngine({ lab, done, meet }: EngineProps<PacketLab>) {
  const [packets] = useState(lab.packets);
  const [text, setText] = useState('');
  const [filter, setFilter] = useState('');
  const [problem, setProblem] = useState('');
  const [picked, setPicked] = useState<number | null>(null);
  const [wrong, setWrong] = useState<string | null>(null);
  const shown = useMemo(() => packets.filter(compileFilter(filter)), [packets, filter]);
  const packet = packets.find((p) => p.no === picked);

  const apply = (value: string) => {
    try {
      const list = packets.filter(compileFilter(value)).map((p) => p.no);
      setFilter(value);
      setProblem('');
      if (value.trim()) for (const t of lab.tasks) if (t.kind === 'filter' && t.shows.length === list.length && t.shows.every((n) => list.includes(n))) meet(t.goal);
    } catch (e) {
      if (!(e instanceof FilterError)) throw e;
      setProblem(e.message);
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault();
    const at = shown.findIndex((p) => p.no === picked);
    const next = shown[Math.min(shown.length - 1, Math.max(0, at + (e.key === 'ArrowDown' ? 1 : -1)))];
    if (next) { setPicked(next.no); document.getElementById(`${lab.id}-p${next.no}`)?.focus(); }
  };

  return (
    <div>
      <p className="max-w-[70ch] px-5 pt-5 pb-4">{lab.intro}</p>
      <form className="flex flex-wrap gap-2 border-t border-line px-5 py-3" onSubmit={(e) => { e.preventDefault(); apply(text); }}>
        <label htmlFor={`${lab.id}-f`} className="sr-only">Display filter</label>
        <input id={`${lab.id}-f`} value={text} onChange={(e) => setText(e.target.value)} placeholder="Filter, for example: dns or tcp.port == 443" className={`field min-w-0 flex-1 basis-64 font-mono text-[0.92rem] ${problem ? 'border-hostile' : filter && filter === text ? 'border-ok' : ''}`} autoComplete="off" autoCapitalize="off" spellCheck={false} />
        <button type="submit" className="btn">Apply</button>
        <button type="button" className="btn btn-quiet" onClick={() => { setText(''); apply(''); }}>Clear</button>
        <p role="status" className={`w-full text-sm ${problem ? 'text-hostile' : 'text-text-3'}`}>{problem || `Showing ${shown.length} of ${packets.length} packets`}</p>
      </form>
      <div className="max-h-80 overflow-auto border-y border-line bg-ink-0" onKeyDown={onKey} data-keys>
        <table className="w-full min-w-[44rem] border-collapse font-mono text-[0.83rem]">
          <thead className="sticky top-0 bg-ink-2 text-left"><tr>{['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Length', 'Info'].map((h) => <th key={h} className="px-3 py-1.5 font-medium">{h}</th>)}</tr></thead>
          <tbody>
            {shown.map((p) => (
              <tr key={p.no} aria-selected={p.no === picked} onClick={() => setPicked(p.no)} className={`cursor-pointer ${p.no === picked ? 'bg-signal-soft' : 'hover:bg-ink-1'}`}>
                <td className="px-3 py-1"><button type="button" id={`${lab.id}-p${p.no}`} aria-label={`Open packet ${p.no}`} onFocus={() => setPicked(p.no)}>{p.no}</button></td>
                <td className="px-3 py-1 text-text-2">{p.time.toFixed(4)}</td><td className="px-3 py-1">{p.src}</td><td className="px-3 py-1">{p.dst}</td>
                <td className={`px-3 py-1 ${tone[p.proto] ?? ''}`}>{p.proto}</td><td className="px-3 py-1 text-text-2">{p.len}</td><td className="px-3 py-1 whitespace-nowrap">{p.info}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <p className="p-5 text-text-2">No packets match this filter.</p>}
      </div>
      <div className="grid lg:grid-cols-2">
        <div className="border-line px-5 py-4 max-lg:border-b lg:border-r" aria-live="polite">
          <h4 className="mb-2 text-lg">{packet ? `Packet ${packet.no}` : 'Inside the packet'}</h4>
          {packet ? packet.layers.map((l) => (
            <details key={`${packet.no}${l.name}`} open className="mb-1.5 font-mono text-[0.86rem]">
              <summary className="font-medium">{l.name}</summary>
              <dl className="grid grid-cols-[minmax(7rem,auto)_minmax(0,1fr)] gap-x-4 py-1 pl-5">{l.fields.map(([k, v]) => <div key={k} className="contents"><dt className="text-text-3">{k}</dt><dd className="break-all">{v}</dd></div>)}</dl>
            </details>
          )) : <p className="text-text-3">Choose a packet in the list to open its layers.</p>}
        </div>
        <div className="space-y-4 px-5 py-4">
          <h4 className="text-lg">Your findings</h4>
          {lab.tasks.map((t) => {
            const met = done.includes(t.goal);
            if (t.kind === 'answer') return <AnswerBox key={t.goal} label={t.prompt} accept={t.accept} done={met} onRight={() => meet(t.goal)} />;
            return (
              <div key={t.goal}>
                <p className={met ? 'flex gap-2 text-text-2' : ''}>{met && <Icon name="check" className="mt-0.5 text-ok" />}<span><RichText>{t.prompt}</RichText></span></p>
                {!met && t.kind === 'select' && <><button type="button" className="btn mt-2" disabled={picked === null} onClick={() => { if (t.accept.includes(picked!)) { setWrong(null); meet(t.goal); } else setWrong(t.goal); }}>{picked === null ? 'Choose a packet first' : `Use packet ${picked}`}</button><p role="status" className="min-h-6 text-hostile">{wrong === t.goal && 'Not that packet. Look at the Info column again.'}</p></>}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
