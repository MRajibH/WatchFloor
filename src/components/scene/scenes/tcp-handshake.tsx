'use client';

import { Chip, Device, Flow, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'SYN', text: 'The laptop asks: “May we talk? I will start counting at 1000.” This first packet has the SYN flag.' },
  { title: 'SYN, ACK', text: 'The server says yes: “I heard you, I expect 1001 next. I start counting at 5000.” It carries both flags, SYN and ACK.' },
  { title: 'ACK', text: 'The laptop confirms: “I expect 5001.” Three packets, and the connection is open. This is the three-way handshake.' },
  { title: 'Data, with receipts', text: 'Now the data flows. Every piece is confirmed. If a receipt is missing, the piece is sent again.' },
  { title: 'A closed door', text: 'If nothing listens on a port, the answer to SYN is RST: go away. If a firewall drops the packet, there is no answer at all.' },
  { title: 'What a scan looks like', text: 'A port scan is one address sending SYN to many ports and never saying anything useful. The replies tell the scanner which doors are open.' },
];

export default function TcpHandshake() {
  const y = [74, 116, 158];
  return (
    <ScenePlayer title="The three-way handshake" steps={steps} height={290}>
      {(s) => (
        <>
          <path d="M60 78V278M420 78V278" stroke="var(--line-strong)" strokeDasharray="3 5" />
          <Device at={[60, 42]} kind="laptop" tone={s === 5 ? 'hostile' : 'friendly'} /><Device at={[420, 42]} kind="server" tone={s === 2 || s === 3 ? 'ok' : 'plain'} />
          <Show when={s < 4}>
            <Show when={s >= 0}><path d={`M72 ${y[0]! + 14}L408 ${y[0]! + 28}`} stroke="var(--signal)" strokeWidth="1.8" /></Show><Show when={s >= 1}><path d={`M408 ${y[1]! + 14}L72 ${y[1]! + 28}`} stroke="var(--friendly)" strokeWidth="1.8" /></Show><Show when={s >= 2}><path d={`M72 ${y[2]! + 14}L408 ${y[2]! + 28}`} stroke="var(--signal)" strokeWidth="1.8" /></Show>
            {s > 0 && <Chip x={174} y={y[0]! + 8} w={132} mono size={12} tone="signal">SYN seq=1000</Chip>}{s > 1 && <Chip x={150} y={y[1]! + 8} w={180} mono size={12} tone="friendly">SYN, ACK seq=5000</Chip>}{s > 2 && <Chip x={174} y={y[2]! + 8} w={132} mono size={12} tone="signal">ACK 5001</Chip>}
          </Show>
          <Flow path={[[72, 88], [400, 102]]} show={s === 0} label="SYN seq=1000" seconds={1.6} /><Flow path={[[408, 130], [80, 144]]} show={s === 1} label="SYN, ACK seq=5000" tone="friendly" seconds={1.6} /><Flow path={[[72, 172], [400, 186]]} show={s === 2} label="ACK 5001" seconds={1.6} />
          <Flow path={[[72, 222], [400, 230]]} show={s === 3} label="data" seconds={1.2} stay={false} /><Flow path={[[408, 250], [80, 258]]} show={s === 3} label="got it" tone="ok" delay={1.3} seconds={1.2} stay={false} />
          <Show when={s === 4}><T x={240} y={150} size={12.5} mono>port 23: closed</T><T x={240} y={222} size={12.5} mono>port 25: blocked by a firewall</T></Show>
          <Flow path={[[72, 104], [400, 104]]} show={s === 4} label="SYN 23" seconds={1} stay={false} /><Flow path={[[408, 124], [80, 124]]} show={s === 4} label="RST" tone="hostile" delay={1.1} seconds={1} /><Flow path={[[72, 190], [250, 190]]} show={s === 4} label="SYN 25" delay={1.4} seconds={0.9} />
          {[21, 22, 23, 80, 443, 445].map((p, i) => <Flow key={p} path={[[72, 92 + i * 30], [330, 92 + i * 30]]} show={s === 5} label={`SYN ${p}`} tone="hostile" delay={i * 0.12} seconds={0.9} />)}
          <Show when={s === 5} delay={1.2}>{[21, 22, 23, 80, 443, 445].map((p, i) => <T key={p} x={406} y={97 + i * 30} size={12} tone={[22, 443].includes(p) ? 'ok' : undefined} anchor="end">{[22, 443].includes(p) ? 'open' : 'RST'}</T>)}</Show>
        </>
      )}
    </ScenePlayer>
  );
}
