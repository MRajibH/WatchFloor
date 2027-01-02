'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone, type Point, type Shape } from '../parts';
import { ScenePlayer } from '../player';

const apps: { name: string; kind: Shape; at: Point }[] = [{ name: 'Payroll', kind: 'database', at: [412, 56] }, { name: 'Labels', kind: 'printer', at: [412, 146] }, { name: 'Files', kind: 'server', at: [412, 236] }];
const steps = [
  { title: 'The castle', text: 'For a long time, security was a wall. Outside is dangerous, inside is safe. Whoever is inside may walk through every room.' },
  { title: 'One click is enough', text: 'Somebody in the warehouse opens the wrong file. The attacker does not climb over the wall. They are carried through the gate.' },
  { title: 'Now every room is open', text: 'Payroll does not ask, because the request comes from inside. That is exactly what the attackers in January hoped for.' },
  { title: 'A doorkeeper for every request', text: 'Zero trust takes the wall out of the calculation. Every request passes one place that asks: who is it, on which device, and may this person use this application?' },
  { title: 'Amara, from her kitchen', text: 'Passkey, company laptop, up to date, and she works in accounts. Yes. That she is at home plays no role at all.' },
  { title: 'The same attacker again', text: 'A right password, but a strange device, and payroll is not for the warehouse. No. And the attempt is written down, so somebody will look at it.' },
  { title: 'If something gets through', text: 'Then it has one room, and not the whole house. Zero trust does not promise that nobody comes in. It makes coming in worth much less.' },
];

export default function CastleOrDoors() {
  return (
    <ScenePlayer title="From one wall to many doors" steps={steps} height={292}>
      {(s) => {
        const castle = s < 3;
        return (
          <>
            <Show when={castle} from={0}><Zone x={128} y={10} w={342} h={272} title="Inside: trusted" tone={s === 2 ? 'hostile' : 'ok'} /></Show>
            {apps.map((a, i) => {
              const bad = s === 2;
              const good = s === 4 && i === 0;
              return (
                <g key={a.name}>
                  <Wire points={castle ? [[250, 146], [300, 146], [340, a.at[1]], [386, a.at[1]]] : [[266, 146], [310, 146], [340, a.at[1]], [366, a.at[1]]]} on={bad || good || (s === 6 && i === 1)} tone={good ? 'ok' : 'hostile'} />
                  <Show when={!castle}><rect x={366} y={a.at[1] - 32} width={8} height={64} rx={2} fill={good ? 'var(--ok)' : 'var(--ink-2)'} stroke={good ? 'var(--ok)' : 'var(--line-strong)'} strokeWidth="1.5" /></Show>
                  <Device at={a.at} kind={a.kind} label={a.name} size={0.9} tone={bad ? 'hostile' : good ? 'ok' : s === 6 ? (i === 1 ? 'hostile' : 'ok') : 'plain'} />
                </g>
              );
            })}
            <Show when={castle}><Device at={[222, 146]} kind="laptop" label="Warehouse" tone={s >= 1 ? 'hostile' : 'plain'} /></Show>
            <Show when={castle}><Device at={[52, 146]} kind="person" label="Attacker" tone={s >= 1 ? 'hostile' : 'off'} /></Show>
            <Flow path={[[80, 146], [196, 146]]} show={s === 1} label="file" tone="hostile" seconds={1.5} />
            <Show when={!castle}>
              <Device at={[52, 146]} kind={s === 4 ? 'laptop' : s === 5 || s === 6 ? 'person' : 'person'} label={s === 4 ? 'Amara' : s >= 5 ? 'Attacker' : 'Anybody'} tone={s === 4 ? 'ok' : s >= 5 ? 'hostile' : 'plain'} />
              <Wire points={[[80, 146], [212, 146]]} on={s >= 4} tone={s === 4 ? 'ok' : 'hostile'} />
              <Device at={[239, 146]} kind="badge" label="Doorkeeper" tone="signal" />
              {s < 6 && [['who?', 'passkey', 'password only'], ['device?', 'ours, updated', 'unknown'], ['may they?', 'accounts: yes', 'warehouse: no']].map(([ask, yes, no], i) => <g key={ask}><Chip x={170} y={8 + i * 30} w={138} h={25} size={12} tone={s === 4 ? 'ok' : s === 5 ? 'hostile' : 'plain'}>{s === 4 ? yes : s === 5 ? no : ask}</Chip></g>)}
            </Show>
            <Show when={s === 5} delay={0.6}><Tick at={[290, 146]} good={false} /><Chip x={150} y={232} w={178} h={34} size={12.5} tone="hostile">blocked, and written down</Chip></Show>
            <Show when={s === 6}><Chip x={144} y={28} w={190} h={40} size={13} tone="signal">one room, not the house</Chip></Show>
            <Show when={s === 4}><T x={239} y={246} size={12.5}>The place plays no role.</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
