'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Which doors are open?', text: 'ss -tulpn lists every port on which this server listens. Each line answers three questions: which port, open to whom, and which program.' },
  { title: 'Open to everyone', text: '0.0.0.0 means: any address may knock. For a website on 443, that is right.' },
  { title: 'Open to this machine only', text: '127.0.0.1 means that only programs on the same server can connect. The database belongs here. Nobody outside needs to reach it.' },
  { title: 'A door nobody ordered', text: 'Port 4444, open to everyone. It is not in the documentation. What is behind it?' },
  { title: 'Port to program', text: 'With sudo you see the name and the number of the process: helper, 40211. With ps you find its path: /opt/.telemetry/helper.' },
  { title: 'And who is connected?', text: 'ss -tnp shows the open connections. The same program talks to 198.51.100.66. Now you have the whole chain: port, process, file, and destination.' },
];
const doors: [string, string, string, number, Tone][] = [['22', '0.0.0.0', 'sshd', 60, 'plain'], ['443', '0.0.0.0', 'nginx', 108, 'ok'], ['5432', '127.0.0.1', 'postgres', 156, 'friendly'], ['4444', '0.0.0.0', 'helper', 204, 'hostile']];

export default function OpenDoors() {
  return (
    <ScenePlayer title="From an open port to the program behind it" steps={steps} height={285}>
      {(s) => (
        <>
          <Zone x={150} y={12} w={318} h={260} title="lf-web-02" />
          <Device at={[58, 100]} kind="globe" label="Outside" tone={s >= 5 ? 'hostile' : 'plain'} />
          {doors.map(([port, to, prog, y, tone], i) => {
            const on = s === 0 || (s === 1 && i === 1) || (s === 2 && i === 2) || (s >= 3 && i === 3);
            const t: Tone = on && s > 0 ? tone : 'plain';
            return (
              <g key={port}>
                <Wire points={i === 2 ? [[404, y + 16], [430, y + 16]] : [[84, 100], [120, y + 16], [162, y + 16]]} on={on && s > 0} tone={tone === 'plain' ? 'signal' : tone} base={i !== 2} />
                <Chip x={162} y={y} w={58} h={32} mono size={14} tone={t}>{port}</Chip><Chip x={228} y={y} w={90} h={32} mono size={12} tone={t}>{to}</Chip>
                {(i !== 3 || s >= 4) && <Chip x={326} y={y} w={78} h={32} mono size={12.5} tone={t}>{prog}</Chip>}
                {i === 3 && s < 4 && <T x={364} y={y + 22} size={18} tone={s === 3 ? 'hostile' : undefined} weight={600}>?</T>}
              </g>
            );
          })}
          <Flow path={[[84, 100], [122, 124]]} show={s === 1} label="hello" tone="ok" />
          <Flow path={[[84, 104], [114, 172]]} show={s === 2} label="hello" tone="hostile" /><Show when={s === 2} delay={0.9}><Tick at={[150, 172]} good={false} /></Show>
          <Show when={s === 4}><Chip x={228} y={242} w={232} h={24} mono size={12} tone="hostile">/opt/.telemetry/helper</Chip></Show>
          <Show when={s === 5}><Chip x={8} y={244} w={112} h={26} mono size={12} tone="hostile">198.51.100.66</Chip></Show>
          <Flow path={[[162, 220], [120, 220], [64, 228]]} show={s === 5} tone="hostile" seconds={1.3} stay={false} />
        </>
      )}
    </ScenePlayer>
  );
}
