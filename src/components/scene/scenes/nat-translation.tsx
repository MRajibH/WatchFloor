'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Private inside', text: 'The laptops use private addresses such as 10.20.10.14. Millions of offices use the same ones, so these addresses mean nothing on the internet.' },
  { title: 'Out through the router', text: 'A packet leaves for a web server. The router replaces the private address with its own public one, 203.0.113.5, and picks a free port.' },
  { title: 'It takes a note', text: 'The router writes down which inside address belongs to which outside port. This note is the NAT table.' },
  { title: 'The answer comes back', text: 'The server answers the public address. The router looks at the port, finds the note, and passes the packet to the right laptop.' },
  { title: 'Two people, one address', text: 'Farhan visits the same site. The server sees one address for both. Only the router knows who is who. That is why its log matters in an investigation.' },
  { title: 'A stranger knocks', text: 'A packet arrives that matches no note. The router does not know whom it is for, so it drops it. That is a useful side effect, but it is not a firewall.' },
];

export default function NatTranslation() {
  return (
    <ScenePlayer title="Many devices, one public address" steps={steps} height={290}>
      {(s) => (
        <>
          <Zone x={8} y={12} w={132} h={266} title="Inside" />
          <Wire points={[[100, 82], [215, 110]]} on={s >= 1 && s < 5} /><Wire points={[[100, 206], [215, 122]]} on={s === 4} tone="friendly" /><Wire points={[[265, 115], [402, 115]]} on={s >= 1 && s < 5} /><Wire points={[[428, 200], [428, 142]]} base={false} />
          <Device at={[74, 82]} kind="laptop" label="Amara" sub=".10.14" tone={s === 0 || s === 3 ? 'signal' : 'plain'} /><Device at={[74, 206]} kind="laptop" label="Farhan" sub=".10.27" tone={s === 4 ? 'friendly' : 'plain'} />
          <Device at={[240, 115]} kind="router" label="Router" sub="203.0.113.5" tone={s === 2 || s === 5 ? 'signal' : 'plain'} /><Device at={[428, 115]} kind="server" label="Website" />
          <Flow path={[[100, 82], [212, 110]]} show={s === 1} label="from .10.14" seconds={1.1} stay={false} /><Flow path={[[268, 115], [398, 115]]} show={s === 1} label="from 203…5" delay={1.2} seconds={1.2} stay={false} />
          <Flow path={[[398, 115], [268, 115]]} show={s === 3} label="to :40001" tone="ok" seconds={1.1} stay={false} /><Flow path={[[212, 110], [102, 82]]} show={s === 3} label="to .10.14" tone="ok" delay={1.2} seconds={1.1} stay={false} />
          <Flow path={[[100, 206], [214, 124]]} show={s === 4} label="from .10.27" tone="friendly" seconds={1.1} stay={false} /><Flow path={[[268, 115], [398, 115]]} show={s === 4} label="from 203…5" tone="friendly" delay={1.2} seconds={1.1} stay={false} />
          <Show when={s >= 2}><T x={160} y={204} anchor="start" size={12} weight={600}>NAT table</T><Chip x={156} y={212} w={208} mono size={12} tone={s === 2 || s === 3 ? 'signal' : 'plain'}>:40001 = 10.20.10.14</Chip></Show>
          <Show when={s >= 4}><Chip x={156} y={242} w={208} mono size={12} tone={s === 4 ? 'friendly' : 'plain'}>:40002 = 10.20.10.27</Chip></Show>
          <Show when={s === 5}><Device at={[428, 240]} kind="person" tone="hostile" size={0.8} /></Show>
          <Flow path={[[404, 232], [312, 160]]} show={s === 5} label="to :5555" tone="hostile" /><Show when={s === 5} delay={1}><Tick at={[240, 66]} good={false} /></Show>
        </>
      )}
    </ScenePlayer>
  );
}
