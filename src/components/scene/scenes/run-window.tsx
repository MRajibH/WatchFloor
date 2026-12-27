'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'What a person sees', text: 'The desktop, the taskbar, and the file window are one program: explorer.exe. It starts whatever Noor clicks.' },
  { title: 'What runs behind it', text: 'Services work without a window. services.exe starts them, and many of them live inside a program called svchost.exe. lsass.exe checks passwords.' },
  { title: 'One pasted line', text: 'Noor presses Windows + R and pastes what a website put on the clipboard. For Windows, this is an order like any other: explorer.exe starts PowerShell.' },
  { title: 'A new program', text: 'PowerShell fetches a file and starts it. The new program runs with Noor’s rights. It can do what Noor can do, and at this moment nothing more.' },
  { title: 'The registry remembers', text: 'Windows keeps its settings in the registry, and its habits too. The key RunMRU holds the last lines from the Run window. The visitor did not think of it.' },
  { title: 'And it comes back', text: 'A scheduled task starts the program again every 15 minutes. Look for the parent, the folder, and the way back. This is the whole method, on every Windows computer.' },
];
const box = { w: 92, h: 28 };

export default function RunWindow() {
  return (
    <ScenePlayer title="What happens when Windows starts a program" steps={steps} height={300}>
      {(s) => (
        <>
          <Zone x={8} y={10} w={226} h={188} title="In front of Noor" /><Zone x={246} y={10} w={226} h={188} title="Behind the scenes" tone={s === 1 ? 'friendly' : 'plain'} />
          <Device at={[50, 80]} kind="person" label="Noor" tone={s === 2 ? 'signal' : 'friendly'} size={0.85} />
          <Wire points={[[72, 80], [118, 80]]} on={s === 2} />
          <Chip x={118} y={66} {...box} mono size={12} tone={s === 0 ? 'signal' : 'friendly'}>explorer</Chip>
          <Wire points={[[164, 94], [164, 114]]} on={s >= 2} tone="hostile" base={s >= 2} /><Show when={s >= 2}><Chip x={118} y={114} {...box} mono size={12} tone="hostile">powershell</Chip></Show>
          <Wire points={[[164, 142], [164, 160]]} on={s >= 3} tone="hostile" base={s >= 3} /><Show when={s >= 3} delay={0.4}><Chip x={118} y={160} {...box} mono size={12} tone="hostile">audiohelper</Chip></Show>
          <Show when={s === 2}><Chip x={18} y={128} w={92} size={12} tone="signal">Windows + R</Chip></Show>
          <Chip x={262} y={46} {...box} mono size={12} tone={s === 1 ? 'friendly' : 'plain'}>services</Chip>
          {[0, 1, 2].map((i) => <g key={i}><Wire points={[[308, 74], [308, 84 + i * 36 + 14], [370, 84 + i * 36 + 14]]} on={s === 1} tone="friendly" /><Chip x={370} y={84 + i * 36} {...box} mono size={12} tone={s === 1 ? 'friendly' : 'plain'}>svchost</Chip></g>)}
          <Chip x={370} y={46} {...box} mono size={12} tone={s === 1 ? 'friendly' : 'plain'}>lsass</Chip>
          <Zone x={8} y={208} w={464} h={82} title="Registry and scheduled tasks" tone={s >= 4 ? 'signal' : 'plain'} />
          <Show when={s >= 4}><Chip x={18} y={236} w={222} h={26} mono size={12} align="start" tone="hostile">RunMRU: powershell -w hid…</Chip><T x={20} y={280} size={12} anchor="start">what was typed in the Run window</T></Show>
          <Show when={s >= 5}><Chip x={250} y={236} w={212} h={26} mono size={12} align="start" tone="hostile">AudioHelper Update</Chip><T x={252} y={280} size={12} anchor="start">a task, every 15 minutes</T></Show>
          <Show when={s < 4}><T x={240} y={256} size={12.5}>settings, programs that start by themselves, old habits</T></Show>
          <Flow path={[[256, 249], [223, 236], [223, 174]]} show={s === 5} tone="hostile" delay={0.6} />
          <Show when={s === 3}><Tick at={[224, 174]} good={false} /></Show>
        </>
      )}
    </ScenePlayer>
  );
}
