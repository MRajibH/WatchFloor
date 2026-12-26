'use client';

import { useReducedMotion } from 'motion/react';
import * as m from 'motion/react-m';
import { useEffect, useState } from 'react';
import { MotionRoot } from '@/components/scene/motion-root';
import { Device, Flow, type Point, type Shape, T, Wire } from '@/components/scene/parts';
import { Icon } from '@/components/ui/icons';
import { useProgress } from '@/lib/progress/store';

type Id = 'gw' | 'amara' | 'farhan' | 'gate' | 'files' | 'portal' | 'backup';
const machines: Record<Id, { at: Point; kind: Shape; name: string; what: string }> = {
  gw: { at: [240, 52], kind: 'firewall', name: 'LF-FW-01', what: 'Firewall' },
  amara: { at: [70, 140], kind: 'laptop', name: 'LF-WS-014', what: 'Amara, finance' },
  farhan: { at: [184, 158], kind: 'laptop', name: 'LF-WS-027', what: 'Farhan, developer' },
  gate: { at: [298, 158], kind: 'screen', name: 'LF-WH-003', what: 'Warehouse, gate 3' },
  portal: { at: [412, 140], kind: 'globe', name: 'LF-WEB-01', what: 'Customer portal' },
  files: { at: [184, 268], kind: 'server', name: 'LF-FILE-01', what: 'File server' },
  backup: { at: [298, 268], kind: 'disk', name: 'LF-BAK-01', what: 'Backups' },
};
const cables: [Id, Id][] = [['gw', 'amara'], ['gw', 'farhan'], ['gw', 'gate'], ['gw', 'portal'], ['farhan', 'files'], ['gate', 'files'], ['files', 'backup']];

type Event = { time: string; text: string; bad?: Id[]; odd?: boolean };
const night: Event[] = [
  { time: '02:11', text: 'LF-BAK-01 finished the nightly backup' },
  { time: '02:14', text: 'LF-WH-003 asked DNS for cdn-sync.example', odd: true },
  { time: '02:15', text: 'LF-WS-027 checked for updates' },
  { time: '02:19', text: 'LF-WH-003 contacted 198.51.100.66, 122 bytes', odd: true, bad: ['gate'] },
  { time: '02:24', text: 'LF-WH-003 contacted 198.51.100.66, 122 bytes', odd: true, bad: ['gate'] },
  { time: '02:27', text: 'LF-WH-003 signed in to LF-FILE-01 as administrator', odd: true, bad: ['gate', 'files'] },
  { time: '02:31', text: 'LF-FILE-01 renamed 4,212 files to .locked', odd: true, bad: ['gate', 'files'] },
  { time: '02:33', text: 'LF-FILE-01 deleted backups on LF-BAK-01', odd: true, bad: ['gate', 'files', 'backup'] },
];
const BEAT = 3000;

/** Ordinary traffic, so that the network looks alive before anything goes wrong. */
function Traffic({ from, to, delay, show }: { from: Point; to: Point; delay: number; show: boolean }) {
  if (!show) return null;
  return <m.circle r={3} fill="var(--friendly)" initial={{ x: from[0], y: from[1], opacity: 0 }} animate={{ x: [from[0], to[0]], y: [from[1], to[1]], opacity: [0, 0.9, 0.9, 0] }} transition={{ duration: 2.4, delay, repeat: Infinity, repeatDelay: 3.6, ease: 'linear' }} />;
}

/** A one-minute night shift. The visitor watches the log and cuts off the right machine, or does not. */
export function NightShift() {
  const wantsCalm = useReducedMotion();
  const motion = useProgress((s) => s.settings.motion);
  const calm = motion === 'reduced' || (motion === 'system' && Boolean(wantsCalm));
  const [at, setAt] = useState(-1);
  const [auto, setAuto] = useState(true);
  const [cut, setCut] = useState<Id[]>([]);
  const [slip, setSlip] = useState<Id | null>(null);

  const started = at >= 0;
  const seen = night.slice(0, at + 1);
  const spread = [...seen].reverse().find((e) => e.bad)?.bad ?? [];
  const caught = cut.includes('gate') && spread.every((id) => cut.includes(id));
  const lost = !caught && at === night.length - 1;
  const over = caught || lost;

  useEffect(() => {
    if (!started || over || !auto || calm) return;
    const timer = setTimeout(() => setAt((n) => n + 1), BEAT);
    return () => clearTimeout(timer);
  }, [at, started, over, auto, calm]);

  const start = () => { setCut([]); setSlip(null); setAuto(true); setAt(0); };
  const isolate = (id: Id) => {
    if (!started || over || cut.includes(id)) return;
    const suspect = id === 'gate' ? at >= 1 : spread.includes(id);
    if (suspect) { setCut([...cut, id]); setSlip(null); } else setSlip(id);
  };
  const tone = (id: Id) => (cut.includes(id) ? 'off' : over && caught ? 'ok' : spread.includes(id) ? 'hostile' : 'plain');
  const current = at >= 0 ? night[at] : undefined;
  const calling = !over && !cut.includes('gate') && (at === 3 || at === 4);

  return (
    <section aria-label="A one-minute night shift" className="overflow-hidden rounded-md border border-line-strong bg-ink-1 lg:grid lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
      <div className="stage relative border-line max-lg:border-b lg:border-r">
        <MotionRoot>
          <svg viewBox="0 0 480 330" className="block w-full select-none" role="group" aria-label="The Lanternfish network. Choose a machine to cut it off.">
            {cables.map(([a, b]) => {
              const hot = [a, b].every((id) => spread.includes(id)) && !cut.some((id) => id === a || id === b);
              return <Wire key={a + b} points={[machines[a].at, machines[b].at]} on={hot} tone="hostile" base={!cut.includes(a) && !cut.includes(b)} />;
            })}
            {!calm && !over && cables.map(([a, b], i) => <Traffic key={`t${a}${b}`} from={machines[i % 2 ? a : b].at} to={machines[i % 2 ? b : a].at} delay={i * 0.9} show={!cut.includes(a) && !cut.includes(b)} />)}
            <Wire points={[[240, 52], [410, 26]]} on={calling} tone="hostile" dashed base={at >= 3 && !cut.includes('gate')} />
            <Flow key={`c${at}`} path={[machines.gate.at, machines.gw.at, [398, 28]]} show={calling} tone="hostile" seconds={1.6} stay={false} />
            <Flow path={[machines.gate.at, machines.files.at]} show={at === 5 && !over && !cut.includes('gate')} label="admin" tone="hostile" seconds={1.3} stay={false} />
            {(Object.entries(machines) as [Id, (typeof machines)[Id]][]).map(([id, x]) => (
              <g key={id} role="button" tabIndex={started && !over ? 0 : -1} aria-disabled={!started || over} aria-label={`Cut off ${x.name}, ${x.what}${cut.includes(id) ? ', already cut off' : ''}`}
                onClick={() => isolate(id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); isolate(id); } }}
                className={started && !over ? 'cursor-pointer [&:hover>rect]:stroke-[var(--signal)] [&:focus-visible>rect]:stroke-[var(--signal)] outline-none' : ''}>
                <rect x={x.at[0] - 31} y={x.at[1] - 31} width={62} height={62} rx={8} fill="transparent" stroke="transparent" strokeWidth={2} />
                <circle cx={x.at[0]} cy={x.at[1]} r={26} fill="var(--ink-1)" />
                <Device at={x.at} kind={x.kind} label={x.name} tone={tone(id)} />
              </g>
            ))}
            {at >= 3 && <T x={424} y={20} size={12} mono anchor="middle" tone="hostile">198.51.100.66</T>}
          </svg>
        </MotionRoot>
      </div>
      <div className="flex min-h-[22rem] flex-col">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <p className="font-medium">Event log</p>
          <p className="font-mono text-sm text-text-2">{current ? `Thu ${current.time}` : 'Thu 02:10'}</p>
        </div>
        <ol aria-live="polite" className="flex-1 space-y-1.5 px-5 py-4 font-mono text-[0.86rem] leading-normal">
          {!started && <li className="font-sans text-base text-text-2">It is ten past two at night. You are the only one awake at a shipping company. Something is about to go wrong on one of these machines. Read the log, then click the machine you want to cut off.</li>}
          {seen.map((e, i) => <li key={e.time} className={i === at ? 'text-text' : 'text-text-3'}><span className="mr-3">{e.time}</span>{e.text}</li>)}
          {slip && !over && <li className="font-sans text-[0.97rem] text-signal">{machines[slip].name} looks healthy. Its owner would like to keep working.</li>}
        </ol>
        <div className="border-t border-line px-5 py-4" role="status">
          {over ? (
            <>
              <p className={`font-semibold ${caught ? 'text-ok' : 'text-hostile'}`}>{caught ? (cut.length === 1 ? 'You stopped it. One machine was affected.' : 'You stopped it late. Two machines were affected.') : 'The files and the backups are gone.'}</p>
              <p className="mt-1 mb-3 text-text-2">{caught ? 'You spotted a program calling the same unknown address every 300 seconds. Analysts call that a beacon, and in module 2 you will catch one in a real capture.' : 'The first clue came at 02:14: a warehouse computer looked up a name nobody knows. It is easy to miss, and you can learn to see it.'}</p>
              <button type="button" className="btn" onClick={start}><Icon name="restart" size={18} />Play again</button>
            </>
          ) : started ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="mr-auto text-text-2">Which machine would you cut off?</p>
              {!calm && <button type="button" className="btn" onClick={() => setAuto(!auto)}><Icon name={auto ? 'pause' : 'play'} size={18} />{auto ? 'Pause' : 'Go on'}</button>}
              {(calm || !auto) && <button type="button" className="btn" onClick={() => setAt((n) => Math.min(night.length - 1, n + 1))}>Next event</button>}
            </div>
          ) : <button type="button" className="btn btn-go" onClick={start}><Icon name="play" size={18} />Start the night shift</button>}
        </div>
      </div>
    </section>
  );
}
