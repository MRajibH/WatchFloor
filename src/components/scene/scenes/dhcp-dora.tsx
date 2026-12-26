'use client';

import { Chip, Device, Flow, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A new device', text: 'A visitor switches on a tablet. It has joined the network, but it has no address yet, so it cannot talk to anyone properly.' },
  { title: 'Discover', text: 'It shouts to everybody: “Is there a DHCP server here?” It has no address, so it signs with 0.0.0.0.' },
  { title: 'Offer', text: 'The DHCP server offers: “You could have 10.20.90.41.”' },
  { title: 'Request', text: 'The tablet answers, again to everybody: “I would like 10.20.90.41, please.” Now other DHCP servers know that their offer was not chosen.' },
  { title: 'Acknowledge', text: 'The server confirms and adds the rest: the mask, the router, the DNS server, and how long the address may be used, the lease.' },
  { title: 'A gift for investigators', text: 'The DHCP log links an address to a MAC address and a time. “Who had 10.20.90.41 last Tuesday at three?” is a question only this log can answer.' },
  { title: 'And a risk', text: 'The tablet believed the first server that answered. A false DHCP server could hand out a false router. Good switches allow DHCP answers only from the right port.' },
];

export default function DhcpDora() {
  return (
    <ScenePlayer title="How a device gets its address" steps={steps} height={280}>
      {(s) => (
        <>
          <Device at={[64, 90]} kind="phone" label="Tablet" sub={s >= 4 ? '10.20.90.41' : 'no address'} tone={s >= 4 && s < 6 ? 'ok' : 'signal'} />
          <Device at={[416, 90]} kind="server" label="DHCP server" tone={s === 2 || s === 4 ? 'signal' : 'plain'} />
          <Show when={s === 6}><Device at={[240, 60]} kind="router" label="False server" tone="hostile" /></Show>
          <Flow path={[[94, 90], [384, 90]]} show={s === 1} label="Discover: anyone?" seconds={1.7} /><Flow path={[[386, 90], [120, 90]]} show={s === 2} label="Offer: .90.41" tone="friendly" seconds={1.7} />
          <Flow path={[[94, 90], [370, 90]]} show={s === 3} label="Request: .90.41" seconds={1.7} /><Flow path={[[386, 90], [120, 90]]} show={s === 4} label="Ack" tone="ok" seconds={1.7} />
          <Flow path={[[214, 66], [104, 84]]} show={s === 6} label="Offer!" tone="hostile" seconds={1.2} />
          <Show when={s === 4}><Chip x={36} y={178} w={124} mono size={12} tone="ok">mask /24</Chip><Chip x={178} y={178} w={124} mono size={12} tone="ok">router .90.1</Chip><Chip x={320} y={178} w={124} mono size={12} tone="ok">DNS .20.53</Chip><Chip x={178} y={214} w={124} mono size={12} tone="ok">lease 8 h</Chip></Show>
          <Show when={s === 5}><T x={240} y={176} size={12} weight={600}>DHCP log</T><Chip x={62} y={186} w={356} mono size={12}>Tue 15:02 .90.41 02:5e:11:7c:03:9a tablet</Chip><Chip x={62} y={218} w={356} mono size={12}>Tue 16:47 .90.42 02:9d:40:18:e2:07 phone</Chip></Show>
          {s >= 1 && s <= 4 && <T x={240} y={264} size={13}>{['', 'D', 'D O', 'D O R', 'D O R A'][s]}</T>}
        </>
      )}
    </ScenePlayer>
  );
}
