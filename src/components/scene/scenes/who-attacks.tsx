'use client';

import { Chip, Device, Show, T, type Shape, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const actors: { name: string; kind: Shape; wants: string; patience: number; skill: number }[] = [
  { name: 'Criminals', kind: 'lock', wants: 'money', patience: 2, skill: 3 },
  { name: 'State', kind: 'globe', wants: 'secrets', patience: 4, skill: 4 },
  { name: 'Activists', kind: 'screen', wants: 'attention', patience: 1, skill: 2 },
  { name: 'Insider', kind: 'badge', wants: 'it depends', patience: 3, skill: 1 },
  { name: 'Beginners', kind: 'laptop', wants: 'fun', patience: 1, skill: 1 },
];
const steps = [
  { title: 'Five kinds of people', text: 'They differ in three things: what they want, how long they wait, and how much they can do. If you know the first, you can guess the next step.' },
  { title: 'Organised crime', text: 'By far the most common. It is a business, with specialists, prices, and customer service. They take whoever is easiest, not whoever is most interesting.' },
  { title: 'Groups that work for a state', text: 'They want knowledge, or a foot in the door for later. They have time and money, and they would rather stay unseen for two years than win today.' },
  { title: 'Hacktivists', text: 'They want to be seen. A flooded website or a changed start page, often on a day that means something. Afterwards, they publish it themselves.' },
  { title: 'Insiders', text: 'They have a badge and a password already. Some are angry, some are paid, and most have simply made a mistake. No wall helps against somebody who is inside.' },
  { title: 'Beginners', text: 'Ready-made tools, rented attacks, and plenty of time. They do not choose you. They try every door in the street, and some are open.' },
  { title: 'The same three doors', text: 'Nearly all of them come in through a missing update, a stolen password, or a person who was tricked. So you do not need to know who it is, in order to begin.' },
];

export default function WhoAttacks() {
  return (
    <ScenePlayer title="Who attacks, and what they want" steps={steps} height={282}>
      {(s) => (
        <>
          {actors.map((a, i) => {
            const x = 50 + i * 95;
            const on = s === i + 1;
            const tone: Tone = on ? 'hostile' : s === 0 || s === 6 ? 'plain' : 'off';
            return (
              <g key={a.name}>
                <Device at={[x, 42]} kind={a.kind} label={a.name} tone={tone} />
                <Show when={s < 6}>
                  <Chip x={x - 42} y={106} w={84} h={28} tone={on ? 'hostile' : 'plain'}>{a.wants}</Chip>
                  {[a.patience, a.skill].map((n, k) => <g key={k}>{[0, 1, 2, 3].map((j) => <rect key={j} x={x - 34 + j * 18} y={170 + k * 56} width={14} height={14} rx={2} fill={j < n ? `var(--${on ? 'hostile' : 'text-3'})` : 'var(--ink-0)'} stroke="var(--line-strong)" />)}</g>)}
                </Show>
              </g>
            );
          })}
          <Show when={s < 6}><T x={8} y={160} size={12} anchor="start">Patience</T><T x={8} y={216} size={12} anchor="start">Skill and money</T></Show>
          <Show when={s === 6}>
            {actors.map((a, i) => [90, 240, 390].map((d) => <path key={`${a.name}${d}`} d={`M${50 + i * 95} 92L${d} 176`} stroke="var(--line-strong)" strokeWidth="1.2" />))}
            {['missing update', 'stolen password', 'tricked person'].map((t, i) => <Chip key={t} x={25 + i * 150} y={178} w={130} h={40} size={13} tone="signal">{t}</Chip>)}
            <T x={240} y={250} size={13}>Close these three, and you stop most of all five.</T>
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
