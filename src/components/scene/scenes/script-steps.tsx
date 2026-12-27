'use client';

import { Chip, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A list of commands', text: 'A script is a text file with commands, one below the other. The first line, #!/bin/bash, says which program should read it.' },
  { title: 'Remember a value', text: 'log="$1" stores the first word after the script name. From now on, $log stands for the file.' },
  { title: 'Decide', text: 'if checks whether the file can be read. If not, the script says so and stops with exit code 1. A good script fails early and says why.' },
  { title: 'Store a result', text: 'total=$( … ) runs a command and keeps what it prints. Here, that is the number of failed sign-ins.' },
  { title: 'Repeat', text: 'while read takes the result line by line. For each line, the script asks: is this number 20 or more?' },
  { title: 'Warn only when it matters', text: 'Two addresses failed. One is noise, and one is an attack. The script stays quiet about the first and warns about the second.' },
];
const code = ['#!/bin/bash', 'log="$1"', 'if [ ! -r "$log" ]; then exit 1; fi', 'total=$(grep -c Failed "$log")', 'while read -r count address; do', '  if [ "$count" -ge 20 ]; then …'];

export default function ScriptSteps() {
  return (
    <ScenePlayer title="How a script works, line by line" steps={steps} height={290}>
      {(s) => (
        <>
          {code.map((l, i) => <Chip key={l} x={14} y={14 + i * 33} w={294} h={28} mono size={12.5} align="start" tone={s === i ? 'signal' : 'plain'}>{l}</Chip>)}
          <T x={394} y={28} size={12.5} weight={600}>What it remembers</T>
          <Show when={s >= 1}><Chip x={322} y={38} w={146} h={28} mono size={12} tone={s === 1 ? 'signal' : 'friendly'}>log = auth.log</Chip></Show>
          <Show when={s >= 3}><Chip x={322} y={72} w={146} h={28} mono size={12} tone={s === 3 ? 'signal' : 'friendly'}>total = 227</Chip></Show>
          <Show when={s >= 4}><Chip x={322} y={106} w={146} h={28} mono size={12} tone={s === 4 ? 'signal' : 'friendly'}>count = {s === 4 ? '14' : '212'}</Chip></Show>
          <Show when={s === 2}><Chip x={322} y={80} w={146} h={28} size={12.5} tone="ok">readable: go on</Chip></Show>
          <T x={14} y={228} anchor="start" size={12.5} weight={600}>On the screen</T>
          <rect x={14} y={236} width={454} height={42} rx={3} fill="var(--ink-0)" stroke="var(--line-strong)" />
          <Show when={s >= 3 && s < 5}><T x={26} y={262} anchor="start" size={12.5} mono>Failed sign-ins: 227</T></Show>
          <Show when={s === 5}><T x={26} y={262} anchor="start" size={12.5} mono tone="hostile">WARNING: 198.51.100.77 failed 212 times</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
