'use client';

import { Chip, Device, Flow, Show, T, Wire, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: '10:42:07, a program starts', text: 'Event 4688: explorer.exe started powershell.exe. If the company switched it on, the whole command line is in it. By default it is not.' },
  { title: '10:42:09, the script itself', text: 'Event 4104, in the PowerShell log: the text that PowerShell carried out. Hidden windows and encoded commands do not help here, because this is written after decoding.' },
  { title: '10:42:13, a way back', text: 'Event 4698: a scheduled task was created. A new service would be event 7045, in the System log.' },
  { title: '10:44:18, a new administrator', text: 'Event 4720: an account was created. Two seconds later, event 4732: it became a member of Administrators.' },
  { title: '10:49:40, the log is wiped', text: 'The visitor empties the Security log. But Windows writes one last line about exactly that: event 1102, with the name of the account.' },
  { title: 'The copy is safe', text: 'Every event had already left for the log server, seconds after it happened. An attacker can wipe the laptop. For the copy, they would need the log server too.' },
];
const events: [string, string, string][] = [['10:42:07', '4688', 'process started'], ['10:42:09', '4104', 'script text'], ['10:42:13', '4698', 'task created'], ['10:44:18', '4720', 'account created'], ['10:49:40', '1102', 'log cleared']];

export default function EventTrail() {
  return (
    <ScenePlayer title="An attack, told by five events" steps={steps} height={290}>
      {(s) => {
        const wiped = s >= 4;
        return (
          <>
            <Zone x={8} y={10} w={222} h={270} title="LF-WS-019" tone={wiped ? 'hostile' : 'plain'} /><Zone x={290} y={10} w={182} h={270} title="LF-LOG-01, the copy" tone={s === 5 ? 'ok' : 'plain'} />
            <Wire points={[[230, 145], [290, 145]]} on={s < 5} tone="friendly" dashed />
            {events.map(([time, id, what], i) => {
              const seen = s >= i;
              const here = seen && (!wiped || i === 4);
              const tone: Tone = i === 4 ? 'hostile' : s === i ? 'signal' : 'plain';
              return (
                <g key={id}>
                  <Show when={here}><Chip x={18} y={40 + i * 47} w={52} h={28} mono size={13} tone={tone}>{id}</Chip><T x={78} y={52 + i * 47} size={12} mono anchor="start">{time}</T><T x={78} y={67 + i * 47} size={12.5} anchor="start">{what}</T></Show>
                  <Show when={seen && wiped && i < 4}><path d={`M18 ${54 + i * 47}h196`} stroke="var(--hostile)" strokeDasharray="3 5" strokeWidth="1.5" /></Show>
                  <Show when={seen} delay={0.6}><Chip x={300} y={40 + i * 47} w={52} h={28} mono size={13} tone={s === 5 ? 'ok' : 'plain'}>{id}</Chip><T x={360} y={59 + i * 47} size={12.5} anchor="start">{what}</T></Show>
                </g>
              );
            })}
            {events.map(([, id], i) => <Flow key={id} path={[[232, 54 + i * 47], [290, 54 + i * 47]]} show={s === i} tone="friendly" stay={false} seconds={0.8} />)}
            <Show when={s === 5}><Device at={[260, 210]} kind="lock" tone="ok" size={0.8} /></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
