'use client';

import { Chip, Device, Flow, Show, T, Wire, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One directory for everyone', text: 'The domain controller keeps one list of all people, computers, and groups. Every computer in the domain asks it: who is this, and may they come in?' },
  { title: 'Folders for order', text: 'Organizational units, or OUs, are the folders of the directory. They do not give any rights. They say where something belongs.' },
  { title: 'Policies flow down', text: 'A Group Policy is a set of settings. Link it to an OU, and every computer or person below gets it, at the next start and then about every 90 minutes.' },
  { title: 'Groups give rights', text: 'Rights go to groups, and people go into groups. The group Domain Admins may do everything on every computer.' },
  { title: 'Groups inside groups', text: 'Tomasz put Warehouse-IT into IT-Operators, for the printers. A year earlier, IT-Operators had been put into Domain Admins. Nobody saw the whole chain.' },
  { title: 'The hidden path', text: 'So a password for label printers, unchanged since 2019, opens the whole company. An attacker looks for exactly such chains. Look for them first.' },
];

export default function DirectoryTree() {
  return (
    <ScenePlayer title="Folders, policies, and groups" steps={steps} height={300}>
      {(s) => {
        const groups = s >= 3;
        const chain = s >= 4;
        const link = (on: boolean): Tone => (s === 5 && on ? 'hostile' : chain && on ? 'signal' : 'plain');
        return (
          <>
            <Device at={[240, 40]} kind="database" tone={s === 0 ? 'signal' : 'friendly'} size={0.9} /><T x={274} y={36} size={13} weight={600} anchor="start" halo>corp.lanternfish.example</T><T x={274} y={53} size={12} mono anchor="start">LF-DC-01</T>
            <Show when={!groups}>
              {[['Staff', 66], ['Workstations', 240], ['Servers', 414]].map(([n, x], i) => <g key={n}><Wire points={[[240, 64], [240, 84], [x as number, 84], [x as number, 102]]} on={s === 1 || (s === 2 && i === 1)} tone={s === 2 ? 'signal' : 'friendly'} base={s >= 1} /><Show when={s >= 1}><Chip x={(x as number) - 58} y={102} w={116} tone={s === 1 ? 'friendly' : s === 2 && i === 1 ? 'signal' : 'plain'}>{n}</Chip></Show></g>)}
              <Device at={[66, 176]} kind="person" label="Noor" size={0.8} tone={s === 0 ? 'friendly' : 'plain'} /><Device at={[204, 176]} kind="laptop" label="WS-019" size={0.8} tone={s === 2 ? 'ok' : s === 0 ? 'friendly' : 'plain'} /><Device at={[276, 176]} kind="laptop" label="WS-027" size={0.8} tone={s === 2 ? 'ok' : s === 0 ? 'friendly' : 'plain'} /><Device at={[414, 176]} kind="server" label="FILE-01" size={0.8} tone={s === 0 ? 'friendly' : 'plain'} />
              <Show when={s === 2}><Chip x={132} y={240} w={216} h={28} size={12.5} tone="signal">Policy: “Record PowerShell”</Chip><T x={240} y={288} size={12}>linked to Workstations, not to Servers</T></Show>
              <Flow path={[[240, 128], [204, 152]]} show={s === 2} tone="signal" delay={0.4} stay={false} /><Flow path={[[240, 128], [276, 152]]} show={s === 2} tone="signal" delay={0.4} stay={false} />
            </Show>
            <Show when={groups}>
              <Zone x={150} y={78} w={180} h={34} tone={s === 3 ? 'signal' : s === 5 ? 'hostile' : 'plain'} /><T x={240} y={100} size={13.5} weight={600}>Domain Admins</T>
              <Chip x={6} y={83} w={122} h={26} mono size={12} tone="friendly">t.zielinski.adm</Chip><Wire points={[[128, 96], [150, 96]]} on tone="friendly" />
              <Show when={s === 3}>{(['laptop', 'laptop', 'server', 'database'] as const).map((k, i) => <g key={i}><Wire points={[[240, 112], [240, 140], [96 + i * 96, 140], [96 + i * 96, 162]]} on tone="signal" /><Device at={[96 + i * 96, 184]} kind={k} size={0.85} tone="ok" label={['WS-019', 'WS-027', 'FILE-01', 'DC-01'][i]!} /></g>)}<T x={240} y={262} size={13}>administrator on all of them</T></Show>
              <Show when={chain}>
                <Wire points={[[240, 142], [240, 112]]} on tone={s === 5 ? 'hostile' : 'signal'} /><Chip x={174} y={142} w={132} h={26} mono size={12} tone={link(true)}>IT-Operators</Chip>
                <Wire points={[[240, 198], [240, 168]]} on tone={s === 5 ? 'hostile' : 'signal'} /><Chip x={174} y={198} w={132} h={26} mono size={12} tone={link(true)}>Warehouse-IT</Chip>
                <Wire points={[[240, 254], [240, 224]]} on tone={s === 5 ? 'hostile' : 'signal'} /><Chip x={174} y={254} w={132} h={26} mono size={12} tone={link(true)}>svc-labels</Chip>
                <T x={318} y={160} size={12} anchor="start">since 2022</T><T x={318} y={216} size={12} anchor="start">since 2023</T><T x={318} y={272} size={12} anchor="start">password from 2019</T>
              </Show>
              <Show when={s === 5}><Device at={[76, 254]} kind="person" label="Attacker" labelAbove tone="hostile" size={0.8} /><Flow path={[[98, 254], [162, 254], [162, 95]]} show={s === 5} tone="hostile" seconds={2.6} /></Show>
            </Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
