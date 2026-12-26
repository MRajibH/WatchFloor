'use client';

import { Chip, Show, T, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Every process has a parent', text: 'When you open a program, another process starts it. Here the desktop, explorer.exe, started a browser and Word. That is normal.' },
  { title: 'A normal child', text: 'Word may start a small helper, for example for printing. Families like this appear thousands of times a day.' },
  { title: 'A strange child', text: 'Now Word starts powershell.exe, a tool for administrators. Why would a document need that? The program is not evil, but the family is odd.' },
  { title: 'A grandchild', text: 'PowerShell downloads a file and starts it from a temporary folder. The name looks like a Windows service, but the location is wrong.' },
  { title: 'Calling home', text: 'The new process opens a connection to an address nobody at Lanternfish knows, and repeats it every five minutes.' },
  { title: 'Read the family, not the name', text: 'Attackers can choose any name. It is much harder to fake the whole family: who started it, from where, as which user, and what it did next.' },
];

export default function ProcessTree() {
  return (
    <ScenePlayer title="A suspicious family of processes" steps={steps} height={290}>
      {(s) => {
        const bad = s >= 2;
        return (
          <>
            <Wire points={[[110, 50], [110, 86], [70, 86], [70, 104]]} />
            <Wire points={[[110, 50], [110, 86], [240, 86], [240, 104]]} on={bad} tone="hostile" />
            <Wire points={[[240, 136], [240, 150], [170, 150], [170, 164]]} base={s >= 1} />
            <Wire points={[[240, 136], [240, 150], [330, 150], [330, 164]]} on={bad} base={bad} tone="hostile" />
            <Wire points={[[330, 196], [330, 224]]} on={s >= 3} base={s >= 3} tone="hostile" />
            <Wire points={[[400, 240], [440, 240], [440, 110]]} on={s >= 4} base={s >= 4} tone="hostile" dashed />
            <Chip x={50} y={20} w={120} h={30} mono>explorer.exe</Chip>
            <Chip x={18} y={104} w={104} h={32} mono>browser.exe</Chip>
            <Chip x={180} y={104} w={120} h={32} mono tone={bad ? 'signal' : 'plain'}>winword.exe</Chip>
            <Show when={s >= 1}><Chip x={114} y={164} w={112} h={32} mono size={12}>splwow64.exe</Chip></Show>
            <Show when={bad}><Chip x={262} y={164} w={138} h={32} mono tone="hostile">powershell.exe</Chip></Show>
            <Show when={s >= 3}><Chip x={252} y={224} w={148} h={32} mono size={12} tone="hostile">svch0st.exe</Chip><T x={326} y={274} size={12}>from a temporary folder</T></Show>
            <Show when={s >= 4}><Chip x={376} y={80} w={98} h={30} mono size={12} tone="hostile">198.51.100.66</Chip></Show>
            <Show when={s === 2}><T x={418} y={184} size={13} anchor="start" tone="hostile">why?</T></Show>
            <Show when={s === 5}><Chip x={196} y={24} w={176} h={30} tone="ok">parent + place + action</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
