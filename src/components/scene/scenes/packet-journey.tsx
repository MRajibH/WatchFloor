'use client';

import { Chip, Device, Flow, Show, T, Wire, type Point } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A long message', text: 'Amara opens the supplier page. Her laptop has to send a request to a server on the other side of the world.' },
  { title: 'Cut into packets', text: 'The network does not carry long messages. The laptop cuts the data into small packets. Each one gets a label: from, to, and a number.' },
  { title: 'First stop: the router', text: 'The server is not in the office, so the laptop hands every packet to its default gateway, the office router.' },
  { title: 'Hop by hop', text: 'Each router reads only the destination and passes the packet to the next router that is closer. No router knows the whole way.' },
  { title: 'Different roads', text: 'If one line is busy or broken, packets take another road. They may even arrive in the wrong order.' },
  { title: 'Put back together', text: 'The server uses the numbers to put the data in order, asks again for anything that is missing, and then answers in the same way.' },
];
const L: Point = [48, 150], G: Point = [140, 150], A: Point = [235, 70], B: Point = [235, 230], C: Point = [330, 150], S: Point = [432, 150];

export default function PacketJourney() {
  return (
    <ScenePlayer title="How a packet finds its way" steps={steps} height={300}>
      {(s) => (
        <>
          <Wire points={[L, G]} on={s >= 2} /><Wire points={[G, A]} on={s >= 3} /><Wire points={[A, C]} on={s >= 3} /><Wire points={[G, B]} on={s >= 4} tone="friendly" /><Wire points={[B, C]} on={s >= 4} tone="friendly" /><Wire points={[C, S]} on={s >= 3} />
          <Device at={L} kind="laptop" label="Laptop" sub="10.20.10.14" tone={s <= 1 ? 'signal' : 'friendly'} />
          <Device at={G} kind="router" label="Office" tone={s === 2 ? 'signal' : 'plain'} />
          <Device at={A} kind="router" labelAbove tone={s === 3 ? 'signal' : 'plain'} /><Device at={B} kind="router" tone={s === 4 ? 'signal' : 'plain'} /><Device at={C} kind="router" />
          <Device at={S} kind="server" label="Server" sub="192.0.2.200" tone={s === 5 ? 'ok' : 'plain'} />
          <Show when={s === 0}><Chip x={12} y={76} w={150} tone="signal">show me the invoices</Chip></Show>
          <Show when={s === 1}>{[1, 2, 3].map((n) => <Chip key={n} x={12 + (n - 1) * 54} y={76} w={48} mono tone="signal">{n} of 3</Chip>)}</Show>
          {[1, 2, 3].map((n) => <Flow key={`a${n}`} path={[L, G]} show={s === 2} label={String(n)} delay={(n - 1) * 0.35} stay={false} />)}
          {[1, 2, 3].map((n) => <Flow key={`b${n}`} path={[G, A, C, S]} show={s === 3} label={String(n)} delay={(n - 1) * 0.5} seconds={2.4} stay={false} />)}
          {[1, 2, 3].map((n) => <Flow key={`c${n}`} path={n === 2 ? [G, B, C, S] : [G, A, C, S]} show={s === 4} label={String(n)} tone={n === 2 ? 'friendly' : 'signal'} delay={(n - 1) * 0.25} seconds={n === 2 ? 1.7 : 2.7} stay={false} />)}
          <Show when={s === 5}>{[1, 2, 3].map((n) => <Chip key={n} x={384 + (n - 1) * 32} y={82} w={28} mono tone="ok">{n}</Chip>)}</Show>
          <Flow path={[S, C, A, G, L]} show={s === 5} label="answer" tone="ok" seconds={2.8} delay={0.5} stay={false} />
          <Show when={s === 0}><T x={332} y={104} size={12}>about 9,000 km</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
