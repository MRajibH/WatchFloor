'use client';

import { Chip, Show, T, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Doors in', text: 'Few people start in security directly. Common first doors are the help desk, a junior SOC job, an internship, or a move from another field.' },
  { title: 'The SOC', text: 'Security operations is one of the largest groups among entry-level posts. You see many real cases quickly, which is why this course aims here first.' },
  { title: 'After one to three years', text: 'With experience, people branch out: responding to incidents, writing detections, testing systems, securing the cloud, or managing risk.' },
  { title: 'Sideways is normal', text: 'These paths cross all the time. A tester who has worked in a SOC writes better reports. A risk specialist who knows logs asks better questions.' },
  { title: 'New ground', text: 'AI security is young. The people doing it came from every other branch. Learning the basics well now keeps this door open later.' },
];

const doors = ['Help desk', 'Internship', 'Career change'];
const later = ['Incident response', 'Detection', 'Pen testing', 'Cloud security', 'Risk (GRC)'];

export default function CareerMap() {
  return (
    <ScenePlayer title="How security careers usually branch" steps={steps} height={290}>
      {(s) => (
        <>
          {doors.map((_, i) => <Wire key={i} points={[[118, 73 + i * 70], [185, 143]]} on={s >= 1} base={s >= 1} />)}
          {later.map((_, i) => <Wire key={i} points={[[272, 143], [330, 40 + i * 52]]} on={s >= 2} base={s >= 2} />)}
          {doors.map((d, i) => <Chip key={d} x={12} y={58 + i * 70} w={106} h={30} tone={s === 0 ? 'signal' : 'plain'}>{d}</Chip>)}
          <Show when={s >= 1}><Chip x={185} y={122} w={87} h={42} tone={s === 1 ? 'signal' : 'friendly'} size={13.5}>Junior SOC</Chip></Show>
          <Show when={s >= 2}>{later.map((d, i) => <Chip key={d} x={330} y={25 + i * 52} w={134} h={30} tone={s === 2 ? 'signal' : s === 3 ? 'friendly' : 'plain'}>{d}</Chip>)}</Show>
          <Show when={s >= 3}>{[0, 1, 2, 3].map((i) => <path key={i} d={`M397 ${56 + i * 52}v18m-4-4 4 4 4-4m-8-10 4-4 4 4`} stroke="var(--friendly)" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />)}</Show>
          <Show when={s >= 4}><Chip x={176} y={228} w={106} h={34} tone="signal">AI security</Chip><path d="M284 245c30 0 26-30 44-34" stroke="var(--signal)" strokeWidth="2" strokeDasharray="4 4" fill="none" /></Show>
          <T x={64} y={34} size={12}>Doors in</T>
        </>
      )}
    </ScenePlayer>
  );
}
