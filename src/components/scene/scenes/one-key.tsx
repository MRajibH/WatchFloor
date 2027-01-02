'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One key, two people', text: 'Noor wants to send the salary list to the payroll office. Both have the same key. It is only a long random number, and whoever has it can lock and open.' },
  { title: 'On the way, only noise', text: 'The locked list passes strangers. They can copy it and keep it, and still have nothing. They do not need to know less about AES than you. Everybody knows how AES works.' },
  { title: 'One character is changed', text: 'Somebody turns one character into another. At the other end the tag no longer fits, so the lock refuses. No wrong salary arrives, because nothing arrives at all.' },
  { title: 'The same list again', text: 'In April the same list travels again. A number that is used only once, the nonce, makes it look completely different. Nobody on the way can see that it is the same.' },
  { title: 'The hard part', text: 'How does the key get to the other side? If it travels in the same mailbox as the list, the stranger has both. The lock is perfect, and it protects nothing.' },
  { title: 'Another way for the key', text: 'So the key needs a way of its own: by phone, in person, or through a method that you will meet in lesson 3, with which two strangers can agree on a key in public.' },
];

export default function OneKey() {
  return (
    <ScenePlayer title="One shared key" steps={steps} height={280}>
      {(s) => (
        <>
          <Wire points={[[85, 120], [395, 120]]} on={s === 1 || s === 2 || s === 3} tone={s === 2 ? 'hostile' : 'signal'} />
          <Device at={[60, 120]} kind="laptop" label="Noor" tone={s === 0 ? 'signal' : 'plain'} />
          <Device at={[420, 120]} kind="server" label="Payroll office" tone={s === 1 || s === 3 || s === 5 ? 'ok' : s === 2 ? 'hostile' : 'plain'} />
          <Device at={[240, 210]} kind="person" label="A stranger" tone={s === 0 || s === 5 ? 'off' : 'hostile'} />
          <Wire points={[[240, 120], [240, 184]]} on={s > 0 && s < 5} tone="hostile" dashed base={s > 0 && s < 5} />
          <g transform="translate(60 62)"><Device at={[0, 0]} kind="key" tone="ok" size={0.7} /></g>
          <Show when={s < 4 || s === 5} delay={s === 5 ? 1.5 : 0}><g transform="translate(420 62)"><Device at={[0, 0]} kind="key" tone="ok" size={0.7} /></g></Show>
          <Show when={s === 0}><Chip x={130} y={46} w={220} h={32} mono size={12} tone="ok">7c1e 0b52 d94f 8a66 …</Chip><T x={240} y={158} size={13}>the same number on both sides</T></Show>
          <Flow path={[[100, 120], [380, 120]]} show={s === 1} label="1bacee48a67f…" seconds={2.2} stay={false} />
          <Show when={s === 1} delay={1.2}><Chip x={290} y={196} w={170} h={30} mono size={12} tone="hostile">1bacee48a67f ???</Chip></Show>
          <Flow path={[[100, 120], [228, 120]]} show={s === 2} label="1bacee48" seconds={1} stay={false} />
          <Flow path={[[252, 120], [372, 120]]} show={s === 2} label="1bacee49" tone="hostile" delay={1.1} seconds={1} stay={false} />
          <Show when={s === 2} delay={2}><Tick at={[372, 92]} good={false} /><Chip x={290} y={196} w={170} h={30} size={12.5} tone="ok">tag wrong: refused</Chip></Show>
          <Show when={s === 3}>
            <Chip x={100} y={28} w={280} h={28} mono size={12}>March  nonce 5f0a…  1bacee48…</Chip>
            <Chip x={100} y={62} w={280} h={28} mono size={12}>April  nonce c2d7…  e07f93b1…</Chip>
          </Show>
          <Flow path={[[100, 120], [380, 120]]} show={s === 3} label="e07f93b1…" seconds={2.2} stay={false} />
          <Flow path={[[104, 120], [236, 120]]} show={s === 4} label="list + key" tone="hostile" seconds={1.2} />
          <Show when={s === 4} delay={1.3}><Chip x={290} y={196} w={170} h={30} size={12.5} tone="hostile">opens it, reads it</Chip></Show>
          <Show when={s === 5}><Wire points={[[78, 62], [402, 62]]} on={s === 5} tone="ok" dashed /></Show>
          <Flow path={[[100, 62], [380, 62]]} show={s === 5} label="key, by phone" tone="ok" seconds={1.5} stay={false} />
          <Flow path={[[100, 120], [380, 120]]} show={s === 5} label="list, by email" seconds={1.6} delay={1.7} stay={false} />
          <Show when={s === 5} delay={2.4}><T x={240} y={160} size={13}>two ways, and nobody sits on both</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
