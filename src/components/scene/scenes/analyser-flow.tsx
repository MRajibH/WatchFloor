'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Not one big program', text: 'The tool has four parts, and each does one thing. You can write, test, and repair them one at a time.' },
  { title: 'Read', text: 'The first part turns lines into events. Damaged lines do not stop it. It counts them, because you must be able to say how much you did not see.' },
  { title: 'Look', text: 'The second part knows the rule: many different users from one address. It does not know where the events come from, and does not care.' },
  { title: 'Ask the next question', text: 'The third part asks what you would ask: did it work? An attack that failed can wait until tomorrow. One that worked cannot.' },
  { title: 'Say it', text: 'The last part writes for people. What happened, to whom, how sure are you, and what should be done first.' },
  { title: 'Prove it', text: 'A test gives the rule a tiny log with a known answer. It takes a second, and it guards you every time you change something.' },
];
const parts: [string, string][] = [['read_events', '240 events'], ['find_spraying', '1 address'], ['find_break_ins', '1 user'], ['make_report', 'a text']];

export default function AnalyserFlow() {
  return (
    <ScenePlayer title="A tool made of four small parts" steps={steps} height={290}>
      {(s) => (
        <>
          <Device at={[40, 62]} kind="file" label="signins.log" tone={s === 1 ? 'signal' : 'plain'} size={0.9} />
          {parts.map(([n, out], i) => {
            const y = 20 + i * 52;
            const tone: Tone = s === i + 1 ? 'signal' : s > i + 1 ? 'ok' : s === 0 ? 'friendly' : 'plain';
            return <g key={n}>{i > 0 && <Wire points={[[200, y - 18], [200, y]]} on={s > i} tone="ok" />}<Chip x={116} y={y} w={168} h={34} mono size={13} tone={tone}>{n}</Chip><Show when={s > i && s < 5}><Wire points={[[284, y + 17], [304, y + 17]]} on tone={tone} /><Chip x={304} y={y + 2} w={104} h={30} size={12.5} tone={tone}>{out}</Chip></Show></g>;
          })}
          <Wire points={[[64, 62], [90, 62], [90, 37], [116, 37]]} on={s >= 1} tone={s === 1 ? 'signal' : 'ok'} /><Flow path={[[64, 62], [90, 62], [90, 37], [116, 37]]} show={s === 1} stay={false} />
          <Show when={s === 1}><Chip x={304} y={60} w={130} h={28} size={12.5} tone="hostile">3 damaged lines</Chip></Show>
          <Show when={s === 2}><T x={306} y={124} size={12.5} mono anchor="start">192.0.2.150: 37 users</T></Show><Show when={s === 3}><T x={306} y={176} size={12.5} mono anchor="start">l.moreau</T></Show>
          <Show when={s === 4}><Zone x={20} y={226} w={440} h={56} tone="ok" /><T x={32} y={248} size={12.5} mono anchor="start">WARNING: 192.0.2.150 tried 37 different users.</T><T x={32} y={268} size={12.5} mono anchor="start">It got into: l.moreau. End the sessions first.</T></Show>
          <Show when={s === 5}><Zone x={304} y={56} w={168} h={120} title="test_spraying" tone="ok" />{['a  x  FAIL', 'b  x  FAIL', 'b  y  FAIL'].map((t, i) => <T key={t} x={318} y={96 + i * 18} size={12.5} mono anchor="start">{t}</T>)}<T x={318} y={162} size={13} mono weight={600} anchor="start" tone="ok">{'== {"x": 2}'}</T><Tick at={[452, 156]} good /><Wire points={[[304, 89], [284, 89]]} on tone="ok" /></Show>
        </>
      )}
    </ScenePlayer>
  );
}
