'use client';

import { Chip, Device, Flow, Show, T, Wire, type Point } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'The analyst notices', text: 'A SOC analyst sees that a warehouse computer is sending data to an unknown address. They check it, decide it is real, and pass it on.' },
  { title: 'The responder takes over', text: 'An incident responder cuts the computer off the network and keeps a copy of its memory and disk as evidence.' },
  { title: 'The engineer closes the door', text: 'A security engineer finds how the attacker got in: an old remote access service. They switch it off everywhere.' },
  { title: 'The tester checks the fix', text: 'A penetration tester, with permission, tries the same way in. It no longer works. They find a second weak spot and report it.' },
  { title: 'The risk specialist makes it last', text: 'A governance and risk specialist updates the policy, tells the director what it cost, and makes sure the old service cannot come back.' },
  { title: 'Together', text: 'One incident, five kinds of work. Nobody does it all, and everyone depends on clear notes from the person before them.' },
];

const at: Point[] = [[60, 80], [180, 80], [300, 80], [420, 80], [240, 205]];
const who = [['Analyst', 'screen'], ['Responder', 'lock'], ['Engineer', 'firewall'], ['Tester', 'key'], ['Risk', 'file']] as const;
const said = ['is it real?', 'stop it', 'fix it', 'prove it', 'keep it fixed'];

export default function TeamRelay() {
  return (
    <ScenePlayer title="One incident passes through five kinds of work" steps={steps} height={275}>
      {(s) => (
        <>
          {[0, 1, 2].map((i) => <Wire key={i} points={[[at[i]![0] + 26, 80], [at[i + 1]![0] - 26, 80]]} on={s > i} />)}
          <Wire points={[[420, 125], [420, 205], [268, 205]]} on={s > 3} />
          {who.map(([name, kind], i) => <Device key={name} at={at[i]!} kind={kind} label={name} tone={s === i ? 'signal' : s === 5 ? 'ok' : s > i ? 'friendly' : 'plain'} />)}
          {[0, 1, 2].map((i) => <Flow key={i} path={[[at[i]![0] + 28, 80], [at[i + 1]![0] - 28, 80]]} show={s === i + 1} stay={false} />)}
          <Flow path={[[420, 125], [420, 205], [268, 205]]} show={s === 4} stay={false} />
          {said.map((t, i) => <Show key={t} when={s === i}><Chip x={at[i]![0] - 52} y={at[i]![1] - 66} w={104} tone="signal">{t}</Chip></Show>)}
          <Show when={s === 5}><T x={240} y={148} size={14} weight={600}>Clear notes hold it together</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
