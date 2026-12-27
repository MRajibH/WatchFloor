'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'systemd, the caretaker', text: 'When Linux starts, the kernel launches one program, systemd, with process number 1. It starts everything else and looks after it.' },
  { title: 'One file for each service', text: 'A unit file is a short text that says what to run, as which user, and when. systemd reads these files and does what they say.' },
  { title: 'start and stop', text: 'systemctl start nginx runs it now. systemctl stop nginx ends it now. Neither says anything about the next restart.' },
  { title: 'enable and disable', text: 'enable means: start it every time the computer starts. A service can run now and still be disabled, or be enabled and not run.' },
  { title: 'It gets up again', text: 'If the program crashes, systemd can start it again within a second. That is wonderful for a website.' },
  { title: 'And wonderful for an intruder', text: 'A bad unit file gets the same care: started at every boot, restarted when somebody stops the process. To remove it, you have to disable the service and not only stop the process.' },
];

export default function ServiceLife() {
  return (
    <ScenePlayer title="The life of a service" steps={steps} height={285}>
      {(s) => {
        const evil = s === 5;
        const names = [['nginx', 60], ['postgresql', 180], ['ssh', 300]] as const;
        return (
          <>
            {names.map(([n, x], i) => <Wire key={n} points={[[240, 72], [240, 110], [x + 20, 110], [x + 20, 150]]} on={s === 0 || (i === 0 && s >= 2 && s <= 4)} />)}
            <Wire points={[[240, 72], [240, 110], [430, 110], [430, 150]]} on={evil} base={evil} tone="hostile" />
            <Device at={[240, 46]} kind="chip" tone={s === 0 ? 'signal' : 'friendly'} /><T x={276} y={42} anchor="start" weight={600}>systemd</T><T x={276} y={58} anchor="start" size={12} mono>PID 1</T>
            {names.map(([n, x], i) => <Device key={n} at={[x + 20, 176]} kind="box" label={n} tone={i === 0 && s === 4 ? 'signal' : i === 0 && s === 2 ? 'ok' : 'plain'} />)}
            <Show when={evil}><Device at={[430, 176]} kind="box" label="telemetry" tone="hostile" /></Show>
            <Show when={s === 1}><Chip x={14} y={18} w={166} h={24} mono size={12} align="start" tone="signal">[Service]</Chip><Chip x={14} y={44} w={166} h={24} mono size={12} align="start" tone="signal">ExecStart=nginx</Chip><Chip x={14} y={70} w={166} h={24} mono size={12} align="start" tone="signal">Restart=always</Chip></Show>
            <Flow path={[[240, 72], [240, 110], [80, 110], [80, 136]]} show={s === 2 || s === 4} label="start" tone={s === 4 ? 'signal' : 'ok'} delay={s === 4 ? 1 : 0} seconds={1.4} stay={false} key={s} />
            <Show when={s === 4}><Tick at={[104, 152]} good={false} /></Show>
            <Show when={s === 2}><Chip x={24} y={244} w={204} h={28} tone="signal">start, stop: now</Chip></Show>
            <Show when={s === 3}><Chip x={24} y={244} w={204} h={28}>start, stop: now</Chip><Chip x={240} y={244} w={226} h={28} tone="signal">enable, disable: at every boot</Chip></Show>
            <Show when={s === 4}><T x={240} y={262} size={13.5}>crashed, and running again a second later</T></Show>
            <Show when={evil}><Chip x={24} y={244} w={204} h={28} tone="hostile">kill: back in a second</Chip><Chip x={240} y={244} w={226} h={28} tone="ok">disable --now: gone</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
