'use client';

import { Chip, Device, Flow, Show, T, Tick } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A file and its label', text: 'Every file on Linux has an owner, a group, and nine small switches. This one is a list of salaries.' },
  { title: 'Three groups of three', text: 'The switches come in threes: read, write, execute. The first three are for the owner, the next three for the group, the last three for everyone else.' },
  { title: 'Noor, the owner', text: 'Noor from human resources owns the file. The first three say r w -, so Noor can read and change it.' },
  { title: 'Someone in the group', text: 'A colleague in the group “hr” gets the middle three: r - -. They can read the file but not change it.' },
  { title: 'Everyone else', text: 'Daniel from the warehouse is neither the owner nor in the group. The last three also say r - -. So Daniel can read all salaries. That is a mistake.' },
  { title: 'Fixed', text: 'chmod 640 turns off the last three. Each digit is a sum: read is 4, write is 2, execute is 1. So 6 is read and write, 4 is read, and 0 is nothing.' },
];

export default function PermissionCheck() {
  return (
    <ScenePlayer title="How Linux decides who may open a file" steps={steps} height={290}>
      {(s) => {
        const set = s === 2 ? 0 : s === 3 ? 1 : s >= 4 ? 2 : -1;
        const mode = [...(s === 5 ? 'rw-r-----' : 'rw-r--r--')];
        return (
          <>
            <Device at={[68, 72]} kind="file" label="salaries.csv" />
            <Chip x={146} y={38} w={148} h={28}>owner: n.haddad</Chip><Chip x={304} y={38} w={100} h={28}>group: hr</Chip>
            <Show when={s >= 1}>
              {mode.map((c, i) => <Chip key={i} x={146 + i * 32 + Math.floor(i / 3) * 14} y={82} w={28} h={34} mono size={17} tone={Math.floor(i / 3) === set ? (s === 4 && c !== '-' ? 'hostile' : s === 5 ? 'ok' : 'signal') : 'plain'}>{c}</Chip>)}
              {['owner', 'group', 'others'].map((t, i) => <T key={t} x={192 + i * 110} y={135} size={12.5} tone={i === set ? 'signal' : undefined}>{t}</T>)}
            </Show>
            <Show when={s >= 5}>{['6', '4', '0'].map((d, i) => <T key={i} x={192 + i * 110} y={164} size={20} mono weight={600} tone="ok">{d}</T>)}</Show>
            <Show when={s >= 2}><Device at={[100, 220]} kind="person" label={s === 2 ? 'Noor' : s === 3 ? 'HR colleague' : 'Daniel'} tone={s === 4 ? 'hostile' : 'friendly'} /></Show>
            <Flow key={s} path={[[128, 220], [330, 220]]} show={s >= 2} label="read" tone={s === 4 ? 'hostile' : s === 5 ? 'hostile' : 'friendly'} />
            <Show when={s >= 2} delay={1}><Tick at={[380, 220]} good={s < 5} /><T x={398} y={225} anchor="start" size={13}>{s < 5 ? 'opens' : 'refused'}</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
