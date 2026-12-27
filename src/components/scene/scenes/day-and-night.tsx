'use client';

import { Chip, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A normal day', text: 'Each mark is one line in the sign-in log. Tomasz signs in at eight, Farhan around ten and again after lunch. A scheduled job runs once an hour. This is the rhythm of the server.' },
  { title: 'Background noise', text: 'A few failed sign-ins from strangers, spread over the day. Every server on the internet gets these. They are worth knowing and not worth waking up for.' },
  { title: 'The night', text: 'Now look at two o’clock. More than two hundred failures in 27 minutes, all from one address. You see the change at once, but only because you know what a normal day looks like.' },
  { title: 'The quiet line', text: 'At 02:38:51 the failures stop. Between them stands one line that says Accepted. Loud failures are not the problem. The silence after them is.' },
  { title: 'Then the story', text: 'Read on from this line: a new account at 02:39, administrator rights, a new service at 02:53, and the goodbye at 02:58.' },
  { title: 'Baseline first', text: 'Look at your logs on a good day. Learn who signs in, from where, and how. Then an unusual line will find you, and not the other way round.' },
];
const x = (h: number) => 24 + (h / 26) * 432;
const people = [2.2, 3.5, 7, 7.1, 10.1];
const noise = [2.3, 3.6, 5, 6.4, 7.8, 9.1, 10.5, 12, 13.4, 15];

export default function DayAndNight() {
  return (
    <ScenePlayer title="What normal looks like, and what does not" steps={steps} height={285}>
      {(s) => (
        <>
          <path d="M24 170H456" stroke="var(--line-strong)" />
          {[['08:00', 2], ['14:00', 8], ['20:00', 14], ['02:00', 20], ['08:00', 26]].map(([t, h]) => <g key={h as number}><path d={`M${x(h as number)} 170v6`} stroke="var(--line-strong)" /><T x={Math.min(444, x(h as number))} y={192} size={12} mono>{t as string}</T></g>)}
          {Array.from({ length: 26 }, (_, i) => <rect key={i} x={x(i + 0.3) - 1} y={158} width={2.5} height={12} fill="var(--line-strong)" />)}
          {people.map((h) => <rect key={h} x={x(h) - 3} y={120} width={6} height={50} rx={1.5} fill="var(--friendly)" />)}
          <Show when={s >= 1}>{noise.map((h) => <rect key={h} x={x(h) - 2} y={146} width={4} height={24} rx={1} fill="var(--signal)" />)}</Show>
          <Show when={s >= 2}>{Array.from({ length: 13 }, (_, i) => <rect key={i} x={x(20.16) + i * 0.9} y={42 + ((i * 29) % 17)} width={1.4} height={128 - ((i * 29) % 17)} fill="var(--hostile)" />)}<T x={x(20) - 8} y={40} anchor="end" size={13} tone="hostile" weight={600}>212 failures, one address</T></Show>
          <Show when={s >= 3}><rect x={x(20.7)} y={92} width={5} height={78} rx={1.5} fill="var(--ok)" /></Show>
          <Show when={s === 3}><Chip x={232} y={212} w={234} h={30} mono size={12} tone="ok">02:38:51 Accepted for deploy</Chip></Show>
          <Show when={s === 4}>{['02:38 deploy signs in', '02:39 new user, now admin', '02:53 new service', '02:58 gone'].map((t, i) => <Chip key={t} x={14 + (i % 2) * 230} y={206 + Math.floor(i / 2) * 36} w={222} h={30} mono size={12} align="start" tone="hostile">{t}</Chip>)}</Show>
          <Show when={s <= 1}><g transform="translate(24 222)"><rect width={6} height={16} rx={1.5} fill="var(--friendly)" /><T x={14} y={13} anchor="start" size={12.5}>our people</T><rect x={110} width={3} height={16} fill="var(--line-strong)" /><T x={122} y={13} anchor="start" size={12.5}>hourly job</T>{s === 1 && <><rect x={214} width={4} height={16} fill="var(--signal)" /><T x={226} y={13} anchor="start" size={12.5}>strangers, failed</T></>}</g></Show>
          <Show when={s === 5}><T x={240} y={234} size={14} weight={600}>Know the good days, and the bad night stands out</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
