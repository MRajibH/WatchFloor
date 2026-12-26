'use client';

import { Chip, Device, Flow, T, Wire, type Point } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Two kinds of address', text: 'Every packet carries two pairs of addresses. The IP addresses say where the journey starts and ends. The MAC addresses say who gets it next.' },
  { title: 'Trip one', text: 'From the laptop to the office router. The IP addresses are the two ends. The MAC addresses are the laptop and the router.' },
  { title: 'Trip two', text: 'The router removes the old MAC addresses and writes new ones for the next trip. The IP addresses stay the same.' },
  { title: 'Trip three', text: 'Again new MAC addresses, same IP addresses. This happens at every router on the way.' },
  { title: 'So remember', text: 'A MAC address never travels further than your own network. If you see one in a log, it belongs to a device that is close to where the log was written.' },
];
const at: Point[] = [[52, 90], [178, 90], [304, 90], [430, 90]];
const macs = [['aa:01', 'bb:01'], ['aa:01', 'bb:01'], ['bb:02', 'cc:01'], ['cc:02', 'dd:01'], ['cc:02', 'dd:01']] as const;

export default function AddressHops() {
  return (
    <ScenePlayer title="MAC changes at every hop, IP stays" steps={steps} height={275}>
      {(s) => (
        <>
          {[0, 1, 2].map((i) => <Wire key={i} points={[[at[i]![0] + 25, 90], [at[i + 1]![0] - 25, 90]]} on={s >= i + 1} />)}
          <Device at={at[0]!} kind="laptop" label="Laptop" tone="friendly" /><Device at={at[1]!} kind="router" label="Router 1" tone={s === 2 ? 'signal' : 'plain'} /><Device at={at[2]!} kind="router" label="Router 2" tone={s === 3 ? 'signal' : 'plain'} /><Device at={at[3]!} kind="server" label="Server" tone={s >= 3 ? 'ok' : 'plain'} />
          {[0, 1, 2].map((i) => <Flow key={i} path={[[at[i]![0] + 28, 90], [at[i + 1]![0] - 28, 90]]} show={s === i + 1} seconds={1.3} />)}
          <T x={16} y={186} anchor="start" size={13} weight={600}>IP</T><Chip x={62} y={168} w={178} h={28} mono tone="friendly">from 10.20.10.14</Chip><Chip x={250} y={168} w={178} h={28} mono tone="friendly">to 192.0.2.200</Chip>
          <T x={16} y={230} anchor="start" size={13} weight={600}>MAC</T><Chip x={62} y={212} w={178} h={28} mono tone={s === 2 || s === 3 ? 'signal' : 'plain'}>from {macs[s]![0]}</Chip><Chip x={250} y={212} w={178} h={28} mono tone={s === 2 || s === 3 ? 'signal' : 'plain'}>to {macs[s]![1]}</Chip>
          <T x={446} y={187} size={12} anchor="start" tone="friendly">same</T><T x={446} y={231} size={12} anchor="start" tone={s >= 2 ? 'signal' : undefined}>{s >= 2 ? 'new' : ''}</T>
        </>
      )}
    </ScenePlayer>
  );
}
