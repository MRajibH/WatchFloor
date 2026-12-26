'use client';

import { Chip, Show, T, Tick, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One real computer', text: 'It has hardware and one operating system. You want to run several things on it that must not disturb each other.' },
  { title: 'Virtual machines', text: 'A hypervisor pretends to be hardware. Each virtual machine has its own complete operating system with its own kernel. That is heavy, and well separated.' },
  { title: 'Containers', text: 'Containers share the kernel of the host. Each one holds only an app and the files it needs. They start in moments and use little memory.' },
  { title: 'Trouble in a VM', text: 'Malware takes over one virtual machine. To get out, it needs a flaw in the hypervisor. Such flaws exist, but they are rare.' },
  { title: 'Trouble in a container', text: 'Malware takes over one container. The wall is thinner here: one flaw in the shared kernel, or one careless setting, and it reaches the host.' },
  { title: 'Which one to use', text: 'For studying dangerous things, use a virtual machine. For running your own apps, containers are quick and tidy. Companies often run containers inside virtual machines.' },
];

export default function VmVsContainer() {
  return (
    <ScenePlayer title="Virtual machines and containers" steps={steps} height={300}>
      {(s) => (
        <>
          <Chip x={16} y={258} w={448} h={30}>Hardware</Chip>
          <Show when={s === 0}><Chip x={16} y={222} w={448} h={30}>Operating system</Chip></Show>
          <Show when={s >= 1}>
            <Chip x={16} y={222} w={214} h={30} tone={s === 1 ? 'signal' : 'plain'}>Hypervisor</Chip>
            {[0, 1].map((i) => { const bad = s === 3 && i === 0; return (
              <g key={i}><Zone x={16 + i * 110} y={42} w={104} h={172} tone={bad ? 'hostile' : 'plain'} />
                <Chip x={24 + i * 110} y={178} w={88} h={28} size={12} tone={bad ? 'hostile' : 'friendly'}>own kernel</Chip><Chip x={24 + i * 110} y={144} w={88} h={28} size={12}>system files</Chip><Chip x={24 + i * 110} y={72} w={88} h={66} tone={bad ? 'hostile' : 'plain'}>App</Chip></g>); })}
            <T x={123} y={28} weight={600}>Virtual machines</T>
          </Show>
          <Show when={s >= 2}>
            <Chip x={250} y={222} w={214} h={30} tone={s === 4 ? 'hostile' : 'friendly'}>Host system, one shared kernel</Chip>
            {[0, 1, 2].map((i) => { const bad = s === 4 && i === 0; return <g key={i}><Zone x={250 + i * 73} y={130} w={68} h={84} tone={bad ? 'hostile' : 'plain'} /><Chip x={256 + i * 73} y={140} w={56} h={36} tone={bad ? 'hostile' : 'plain'}>App</Chip><Chip x={256 + i * 73} y={181} w={56} h={26} size={12}>files</Chip></g>; })}
            <T x={357} y={28} weight={600}>Containers</T>
          </Show>
          <Show when={s === 3}><path d="M68 214v18" stroke="var(--hostile)" strokeWidth="2.5" strokeDasharray="3 3" /><Tick at={[68, 236]} good={false} /><T x={357} y={76} size={13}>stopped by the</T><T x={357} y={94} size={13}>hypervisor</T></Show>
          <Show when={s === 4}><path d="M284 208v16m-5-5 5 6 5-6" stroke="var(--hostile)" strokeWidth="2.5" fill="none" /><T x={357} y={100} size={13} tone="hostile">thinner wall</T></Show>
          <Show when={s === 5}><Tick at={[212, 24]} good /><T x={357} y={76} size={13}>quick and light</T><T x={357} y={96} size={13}>not for malware</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
