'use client';

import { Chip, Device, Flow, Show, T, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Someone signs in', text: 'Someone types the username and password of Amara, who pays the invoices at Lanternfish. The password is correct.' },
  { title: 'The system writes it down', text: 'The sign-in system adds one line to its log: who, when, and from which address. It does this for every sign-in, good or bad.' },
  { title: 'The logs meet in one place', text: 'Logs from every system flow into one big searchable store called a SIEM. Yesterday it received 2 million lines. Nobody reads them all.' },
  { title: 'A rule compares', text: 'A detection rule looks for patterns. This one asks: has the same person signed in from two places that are too far apart?' },
  { title: 'An alert is raised', text: 'The rule matches, so the SIEM creates an alert and puts it in a queue. An alert is a question, not an answer.' },
  { title: 'You decide', text: 'You open the evidence and decide what is true. That judgement is the job. A rule can count kilometres, but it cannot ask Amara where she is.' },
];

export default function AlertPath() {
  return (
    <ScenePlayer title="How one sign-in becomes an alert" steps={steps} height={270}>
      {(s) => (
        <>
          <Wire points={[[70, 85], [165, 85]]} on={s >= 1} />
          <Wire points={[[215, 85], [310, 85]]} on={s >= 2} />
          <Wire points={[[335, 110], [335, 195], [262, 195]]} on={s >= 4} base={s >= 4} tone="hostile" />
          <Wire points={[[210, 195], [115, 195]]} on={s >= 5} base={s >= 5} />
          <Device at={[45, 85]} kind="person" label="Sign-in" sub="08:47" tone={s === 0 ? 'signal' : 'plain'} />
          <Device at={[190, 85]} kind="key" label="Sign-in system" tone={s === 1 ? 'signal' : 'plain'} />
          <Device at={[335, 85]} kind="database" label={s < 4 ? 'SIEM' : undefined} tone={s === 2 || s === 3 ? 'signal' : 'plain'} />
          <Flow path={[[70, 85], [165, 85]]} show={s === 0} label="password" stay={false} />
          <Show when={s >= 1 && s < 3}><Chip x={128} y={18} w={124} mono size={12}>amara ok 08:47</Chip></Show>
          {[0, 1, 2, 3].map((i) => <Flow key={i} path={[[215, 85], [310, 85]]} show={s === 2} delay={i * 0.28} seconds={0.9} stay={false} tone={i === 2 ? 'signal' : 'plain'} />)}
          <Show when={s >= 3}>
            <Zone x={372} y={44} w={98} h={84} title="Rule" tone={s === 3 ? 'signal' : 'plain'} />
            <T x={421} y={82} size={12}>2 places</T><T x={421} y={98} size={12}>1 person</T><T x={421} y={114} size={12}>1 hour</T>
          </Show>
          <Show when={s >= 4}><Device at={[236, 195]} kind="screen" label="Alert queue" tone={s === 4 ? 'hostile' : 'plain'} /></Show>
          <Show when={s >= 5}><Device at={[90, 195]} kind="badge" label="You" tone="ok" /></Show>
        </>
      )}
    </ScenePlayer>
  );
}
