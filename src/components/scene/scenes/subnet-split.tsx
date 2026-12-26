'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One street', text: 'An address has two parts: the street and the house. In 10.20.10.14/24, the first 24 bits are the street, and the last 8 are the house.' },
  { title: 'How many houses?', text: 'Eight bits give 256 numbers. The first names the street itself and the last means “everyone here”, so 254 are left for devices.' },
  { title: 'Everyone in one street', text: 'If all of Lanternfish shares one network, an infected warehouse scanner can talk to every laptop and server directly.' },
  { title: 'Cut it in two', text: 'Move the line by one bit, to /25, and you get two streets with 126 houses each: .0 to .127 and .128 to .255.' },
  { title: 'A checkpoint between them', text: 'To get from one street to the other, traffic now has to pass a router or firewall. That is the place where you can say no.' },
];

export default function SubnetSplit() {
  return (
    <ScenePlayer title="Cutting a network into smaller ones" steps={steps} height={280}>
      {(s) => {
        const cut = s >= 3;
        return (
          <>
            {[...'10.20.10'.split('.'), '14'].map((o, i) => <Chip key={i} x={112 + i * 66} y={12} w={60} h={32} mono size={16} tone={i < 3 ? 'friendly' : 'signal'}>{o}</Chip>)}
            <T x={400} y={34} size={16} mono anchor="middle">{cut ? '/25' : '/24'}</T>
            <T x={208} y={62} size={12} tone="friendly">street ({cut ? 25 : 24} bits)</T><T x={340} y={62} size={12} tone="signal">house ({cut ? 7 : 8} bits)</T>
            <Show when={!cut}><Zone x={14} y={82} w={452} h={184} title="10.20.10.0/24" tone={s === 2 ? 'hostile' : 'plain'} /></Show>
            <Show when={cut}><Zone x={14} y={82} w={200} h={184} title="10.20.10.0/25" tone="friendly" /><Zone x={266} y={82} w={200} h={184} title="10.20.10.128/25" tone="signal" /></Show>
            <Show when={s === 1}><T x={240} y={150} size={22} mono>256 - 2 = 254</T><T x={240} y={178} size={13}>.0 names the network, .255 is for everyone</T></Show>
            <Show when={s >= 2}>
              <Wire points={[[96, 178], [196, 178]]} on={s === 2} base={!cut} tone="hostile" /><Wire points={[[146, 178], [334, 178]]} on={s === 2} base={!cut} tone="hostile" />
              <Device at={[72, 178]} kind="phone" label="Scanner" tone="hostile" /><Device at={[164, 178]} kind="screen" label="Gate PC" />
              <Device at={[322, 178]} kind="laptop" label="Laptop" tone={s === 2 ? 'hostile' : 'ok'} /><Device at={[410, 178]} kind="server" label="Server" tone={s === 2 ? 'hostile' : 'ok'} />
            </Show>
            <Show when={s >= 4}><Device at={[240, 130]} kind="firewall" tone="signal" /></Show>
            <Flow path={[[96, 160], [212, 132]]} show={s === 4} tone="hostile" /><Show when={s === 4} delay={0.9}><Tick at={[240, 172]} good={false} /></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
