'use client';

import { Chip, Show, T, Tick, Wire, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Tuesday, as it was', text: 'Six steps, from a pasted line to a wiped log. Nothing stopped any of them.' },
  { title: 'No Run window, more doubt', text: 'Most people never need Windows + R. A policy can remove it for them. And everyone at Lanternfish has now seen what such a page looks like.' },
  { title: 'No administrator rights', text: 'A normal account cannot make new administrators or wipe the Security log. This one change removes three of the six steps.' },
  { title: 'Protected passwords', text: 'LSA protection and Credential Guard keep passwords and tickets where even an administrator’s program cannot read them.' },
  { title: 'A record that cannot be wiped', text: 'Command lines and script text are switched on, and every event leaves the laptop at once. If something does get through, you will see it.' },
  { title: 'Tuesday, with shields', text: 'No single shield is perfect. But now the attacker needs luck at every step, and you need to notice only one of them.' },
];
/** What the visitor did, and what stops it from which step of the scene. A later shield stands behind the earlier one. */
const rows: [string, [number, string][]][] = [['pasted line runs', [[1, 'no Run window']]], ['program in AppData', [[5, 'only approved apps']]], ['new administrator', [[2, 'normal account']]], ['passwords in memory', [[2, 'normal account'], [3, '+ LSA protection']]], ['ticket for svc-labels', [[5, 'long password, AES']]], ['log wiped', [[2, 'normal account'], [4, '+ copy on LF-LOG-01']]]];

export default function WindowsShields() {
  return (
    <ScenePlayer title="The same attack, against a hardened laptop" steps={steps} height={296}>
      {(s) => (
        <>
          <T x={120} y={24} size={13} weight={600}>What the visitor did</T><T x={366} y={24} size={13} weight={600}>What stops it now</T>
          {rows.map(([what, shields], i) => {
            const [from, shield] = shields.findLast(([n]) => s >= n) ?? shields[0]!;
            const on = s >= from;
            const fresh = s === from && s < 5;
            const tone: Tone = on ? 'plain' : 'hostile';
            const y = 38 + i * 42;
            return (
              <g key={what}>
                {i > 0 && <Wire points={[[120, y - 12], [120, y]]} on={!on} tone="hostile" />}
                <Chip x={28} y={y} w={184} h={30} size={13} tone={tone}>{what}</Chip>
                <Wire points={[[274, y + 15], [214, y + 15]]} on={on} tone={fresh ? 'signal' : 'ok'} base={on} />
                <Show when={on}><Chip x={274} y={y} w={184} h={30} size={13} tone={fresh ? 'signal' : 'ok'}>{shield}</Chip><Tick at={[243, y + 15]} good /></Show>
              </g>
            );
          })}
        </>
      )}
    </ScenePlayer>
  );
}
