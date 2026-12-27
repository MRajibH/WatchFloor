'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Your own computer', text: 'It needs about 16 GB of memory and 130 GB of free disk space. Everything that follows happens inside it.' },
  { title: 'A network with a wall', text: 'The machines get an internal network, 10.0.50.0/24, without any way to your home network or to the internet.' },
  { title: 'The domain controller', text: 'Windows Server with a fixed address and a good name. It becomes the first controller of the domain lab.internal, and it answers DNS too.' },
  { title: 'A computer that joins', text: 'Windows 11 asks the controller for names, and then joins the domain. From now on it trusts the controller, and people can sign in with domain accounts.' },
  { title: 'Order and rules', text: 'OUs, two normal people, a separate administrator, a password rule, and one policy that travels from the controller to the client.' },
  { title: 'Prove that it works', text: 'Sign in as Amara, run gpresult, and find your own sign-in as event 4624 on the client and 4768 on the controller. Then write down how you did it.' },
];

export default function DomainBuild() {
  return (
    <ScenePlayer title="A domain on your own desk" steps={steps} height={290}>
      {(s) => {
        const wall: Tone = s === 1 ? 'signal' : 'ok';
        return (
          <>
            <Zone x={8} y={10} w={464} h={270} title="Your computer" tone={s === 0 ? 'signal' : 'plain'} />
            <Show when={s >= 1}><Zone x={24} y={44} w={340} h={222} title="Internal network 10.0.50.0/24" tone={wall} dashed /></Show>
            <Device at={[424, 96]} kind="globe" label="Internet" tone={s >= 1 ? 'off' : 'plain'} size={0.85} /><Show when={s >= 1}><Tick at={[388, 96]} good={false} /></Show>
            <Show when={s === 0}><Chip x={60} y={90} w={250} h={30} tone="signal">16 GB of memory</Chip><Chip x={60} y={130} w={250} h={30} tone="signal">130 GB of free disk space</Chip><Chip x={60} y={170} w={250} h={30} tone="signal">virtualisation switched on</Chip></Show>
            <Show when={s >= 2}><Device at={[104, 112]} kind="server" label="LAB-DC-01" sub="10.0.50.10" tone={s === 2 ? 'signal' : 'friendly'} /></Show>
            <Show when={s >= 3}><Wire points={[[132, 112], [264, 112]]} on={s >= 3} tone="friendly" /><Device at={[290, 112]} kind="laptop" label="LAB-WS-01" sub="10.0.50.20" tone={s === 3 ? 'signal' : 'friendly'} /></Show>
            <Flow path={[[262, 112], [180, 112]]} show={s === 3} label="join" /><Flow path={[[134, 112], [204, 112]]} show={s === 4} label="policy" />
            <Show when={s === 4}>{['Staff', 'a.okafor', 'lab.adm', '14 characters'].map((t, i) => <Chip key={t} x={36 + (i % 2) * 160} y={188 + Math.floor(i / 2) * 34} w={150} h={28} mono size={12} tone={i === 2 ? 'signal' : 'friendly'}>{t}</Chip>)}</Show>
            <Show when={s === 5}><Chip x={36} y={190} w={150} h={30} mono size={12.5} tone="ok">4768 ticket</Chip><Chip x={200} y={190} w={150} h={30} mono size={12.5} tone="ok">4624 sign-in</Chip><T x={194} y={246} size={13}>one sign-in, seen on both machines</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
