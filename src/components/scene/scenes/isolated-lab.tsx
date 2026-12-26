'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Your computer', text: 'This is your real computer. It holds your photos, your passwords, and your homework. Nothing risky should ever run here directly.' },
  { title: 'A lab inside it', text: 'You add a hypervisor and two virtual machines: one to work from, and one that is weak on purpose.' },
  { title: 'An internal network', text: 'Both machines join an internal network that exists only inside the hypervisor. They can reach each other and nothing else.' },
  { title: 'Test the wall', text: 'From the weak machine you try to reach the internet and your home network. Both must fail. If they work, stop and fix the settings.' },
  { title: 'Take a snapshot', text: 'Before you break anything, save a snapshot. It is a bookmark in time.' },
  { title: 'Break it, then go back', text: 'You practise, and the weak machine ends up in a terrible state. One click, and it is as good as new.' },
];

export default function IsolatedLab() {
  return (
    <ScenePlayer title="A safe place to break things" steps={steps} height={295}>
      {(s) => (
        <>
          <Zone x={12} y={12} w={352} h={270} title="Your computer" />
          <Show when={s >= 1}><Zone x={74} y={44} w={278} h={226} title="Hypervisor" tone={s >= 2 ? 'ok' : 'plain'} dashed={s >= 2} /></Show>
          <Device at={[44, 90]} kind="file" size={0.75} /><Device at={[44, 150]} kind="key" size={0.75} />
          <Device at={[430, 100]} kind="globe" label="Internet" /><Device at={[430, 210]} kind="router" label="Home" />
          <Wire points={[[172, 150], [262, 150]]} on={s >= 2} base={s >= 2} tone="ok" />
          <Show when={s >= 1}><Device at={[146, 150]} kind="laptop" label="Work VM" tone="friendly" /><Device at={[288, 150]} kind="server" label="Weak VM" tone={s === 5 ? 'hostile' : 'plain'} /></Show>
          <Show when={s === 2}><T x={217} y={138} size={12}>internal only</T></Show>
          <Flow path={[[314, 145], [345, 118]]} show={s === 3} tone="hostile" /><Flow path={[[314, 158], [345, 195]]} show={s === 3} tone="hostile" delay={0.4} />
          <Show when={s === 3} delay={1}><Tick at={[372, 108]} good={false} /><Tick at={[372, 204]} good={false} /></Show>
          <Show when={s >= 4}><Chip x={232} y={222} w={112} tone={s === 4 ? 'signal' : 'ok'} size={12}>{s === 4 ? 'snapshot saved' : 'go back'}</Chip></Show>
        </>
      )}
    </ScenePlayer>
  );
}
