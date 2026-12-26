'use client';

import { Chip, Device, Flow, Show, T, Tick, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Two floors', text: 'A computer has an upper floor for programs, called user space, and a guarded lower floor for the kernel. Hardware is below that.' },
  { title: 'A program wants a file', text: 'The text editor cannot touch the disk itself. It has to ask the kernel: “please open notes.txt”. This request is a system call.' },
  { title: 'The kernel checks', text: 'Who is asking? Is this account allowed to read this file? The kernel checks every single time.' },
  { title: 'Yes', text: 'The answer is yes, so the kernel fetches the file from the disk and hands a copy to the editor.' },
  { title: 'No', text: 'Another program asks for the file that holds the passwords. The kernel looks at the rules and refuses. The program cannot go around it.' },
  { title: 'Why attackers want the lower floor', text: 'Code that runs inside the kernel is not checked by anyone. It can hide files, processes, and itself. That is why a flaw in the kernel or in a driver is so serious.' },
];

export default function KernelUser() {
  return (
    <ScenePlayer title="Programs ask, the kernel decides" steps={steps} height={300}>
      {(s) => (
        <>
          <Zone x={12} y={10} w={456} h={112} title="User space" />
          <Zone x={12} y={134} w={456} h={70} title="Kernel" tone={s === 5 ? 'hostile' : s === 2 ? 'signal' : 'friendly'} />
          <Device at={[110, 74]} kind="file" label="" tone={s >= 1 && s <= 3 ? 'signal' : 'plain'} size={0.9} />
          <T x={142} y={79} anchor="start">Editor</T>
          <Device at={[330, 74]} kind="box" label="" tone={s === 4 ? 'hostile' : 'plain'} size={0.9} />
          <T x={362} y={79} anchor="start">Unknown app</T>
          <Device at={[110, 262]} kind="disk" tone={s === 3 ? 'signal' : 'plain'} size={0.9} /><T x={142} y={267} anchor="start">Disk</T>
          <Device at={[250, 262]} kind="chip" size={0.9} /><T x={282} y={267} anchor="start">Processor</T>
          <Device at={[390, 262]} kind="globe" size={0.9} /><T x={422} y={267} anchor="start">Net</T>
          <Flow path={[[110, 98], [180, 170]]} show={s === 1} label="open notes.txt" />
          <Show when={s === 2}><Chip x={170} y={158} w={178} tone="signal">owner matches: allow?</Chip></Show>
          <Flow path={[[110, 238], [110, 100]]} show={s === 3} label="notes.txt" tone="ok" />
          <Show when={s === 3}><Tick at={[190, 168]} good /></Show>
          <Flow path={[[330, 98], [330, 150]]} show={s === 4} label="read passwords" tone="hostile" />
          <Show when={s === 4} delay={1}><Tick at={[402, 150]} good={false} /></Show>
          <Show when={s === 5}><Chip x={120} y={158} w={240} tone="hostile">bad driver: no checks here</Chip></Show>
          <Show when={s === 0}><T x={300} y={172} size={13}>only the kernel touches hardware</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
