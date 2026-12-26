'use client';

import { Chip, Device, Flow, Show, T, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Power', text: 'You press the button. The memory is empty and the processor knows nothing yet. It can only do one thing: start the firmware.' },
  { title: 'Firmware', text: 'A small program on the main board, called UEFI, wakes the screen, the keyboard, and the disk, and checks that they work.' },
  { title: 'Bootloader', text: 'The firmware finds the bootloader on the disk and checks its signature. If somebody has changed it, Secure Boot refuses to run it.' },
  { title: 'Kernel', text: 'The bootloader copies the kernel, the core of the operating system, from the disk into memory. From now on the kernel is in charge.' },
  { title: 'Services', text: 'The kernel starts the background services: network, time, printing, updates, and the security software.' },
  { title: 'You sign in', text: 'The sign-in screen appears. When your password is right, the system starts programs with your rights and no more.' },
  { title: 'An app', text: 'You open an app. Its code is copied from the disk into memory, and the processor starts to work through it, billions of small steps a second.' },
];
const names = ['firmware', 'bootloader', 'kernel', 'services', 'your session', 'app'];

export default function BootSequence() {
  return (
    <ScenePlayer title="From the power button to an app" steps={steps} height={285}>
      {(s) => (
        <>
          <Device at={[70, 78]} kind="chip" label="Processor" tone={s >= 0 ? 'signal' : 'plain'} />
          <Device at={[70, 210]} kind="disk" label="Disk" tone={s >= 2 && s !== 5 ? 'friendly' : 'plain'} />
          <Wire points={[[95, 78], [205, 78]]} on={s >= 1} />
          <Wire points={[[96, 210], [160, 210], [205, 190]]} on={s === 2 || s === 3 || s === 6} tone="friendly" />
          <rect x={205} y={22} width={258} height={246} rx={6} fill="color-mix(in oklch, var(--ink-0) 60%, transparent)" stroke="var(--line-strong)" />
          <T x={217} y={42} anchor="start" weight={500}>Memory</T>
          <Show when={s === 0}><T x={334} y={150} size={14}>empty</T></Show>
          {names.map((n, i) => (
            <Show key={n} when={s >= i + 1} from={-12}><Chip x={217} y={228 - i * 35} w={234} h={29} tone={s === i + 1 ? 'signal' : i === 2 ? 'friendly' : 'plain'}>{n}</Chip></Show>
          ))}
          <Flow path={[[96, 210], [205, 190]]} show={s === 2 || s === 3 || s === 6} key={s} label={s === 2 ? 'loader' : s === 3 ? 'kernel' : 'code'} tone="friendly" stay={false} />
          <Show when={s === 2}><Chip x={18} y={128} w={150} tone="ok" size={12}>signature is good</Chip></Show>
        </>
      )}
    </ScenePlayer>
  );
}
