'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One action', text: 'A person tests whether a web server has an old weakness. Look at the action itself. Is it legal? You cannot tell yet.' },
  { title: 'Without permission', text: 'The owner never agreed. In most countries this is a crime, even if nothing breaks and even if the person meant well.' },
  { title: 'With permission', text: 'Now the owner has signed an agreement. The same action, with the same tool, is a professional service.' },
  { title: 'Inside the scope', text: 'The agreement names two systems. Testing those two is allowed.' },
  { title: 'Outside the scope', text: 'A third server is visible, but it is not in the agreement. It may belong to another company. Testing it is not allowed, even though you could.' },
  { title: 'When in doubt, ask', text: 'The right move is to write to the owner: “I can see this server. May I include it?” A yes in writing moves the line. Nothing else does.' },
];

export default function PermissionLine() {
  return (
    <ScenePlayer title="The same action, legal or not" steps={steps} height={275}>
      {(s) => (
        <>
          <Show when={s >= 3}><Zone x={222} y={16} w={118} h={238} title="In scope" tone="ok" dashed /></Show>
          <Wire points={[[90, 135], [255, 90]]} on={s >= 1 && s <= 3} tone={s === 1 ? 'hostile' : 'ok'} />
          <Wire points={[[90, 140], [255, 200]]} on={s === 3} base={s >= 3} tone="ok" />
          <Wire points={[[90, 130], [180, 40], [400, 60], [410, 108]]} on={s === 4} base={s >= 4} tone="hostile" dashed />
          <Device at={[64, 135]} kind="person" label="Tester" tone={s === 1 ? 'hostile' : s >= 2 ? 'friendly' : 'plain'} />
          <Device at={[281, 82]} kind="server" label="Web" tone={s === 1 ? 'hostile' : s >= 2 ? 'ok' : 'plain'} />
          <Show when={s >= 3}><Device at={[281, 195]} kind="server" label="Shop" tone="ok" /></Show>
          <Show when={s >= 4}><Device at={[410, 135]} kind="server" label="Unknown" tone={s === 4 ? 'hostile' : 'plain'} /></Show>
          <Flow path={[[92, 135], [253, 90]]} show={s <= 2} label="test" tone={s === 1 ? 'hostile' : s === 2 ? 'ok' : 'signal'} key={s} />
          <Show when={s === 1}><Tick at={[172, 78]} good={false} /><T x={172} y={62} size={13} weight={600}>crime</T></Show>
          <Show when={s >= 2}><Chip x={16} y={206} w={112} tone="ok" size={12}>signed agreement</Chip></Show>
          <Show when={s === 5}><Chip x={352} y={206} w={116} tone="signal" size={12}>May I include it?</Chip></Show>
        </>
      )}
    </ScenePlayer>
  );
}
