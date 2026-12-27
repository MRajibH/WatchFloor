'use client';

import { Chip, Flow, Show, T, Wire, type Point } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One tree', text: 'Linux has no drive letters. There is one tree, and it starts at the root, written as a single slash. Everything hangs below it, even other disks.' },
  { title: 'Settings live in /etc', text: 'Almost every setting on the system is a text file below /etc. If you want to know how a server is set up, read here.' },
  { title: 'Logs live in /var/log', text: '/var holds things that change all the time: logs, databases, websites. For an analyst, /var/log is the most important folder of all.' },
  { title: 'People live in /home', text: 'Each user has a folder of their own. The administrator root is the exception and lives in /root.' },
  { title: 'Anyone may write in /tmp', text: 'Every program can drop files here. So can every intruder. A program that runs from /tmp deserves a second look.' },
  { title: 'Two ways to say where', text: '/var/log/auth.log starts at the top and works from anywhere. log/auth.log starts where you are now, and works only if you are in /var.' },
  { title: 'find walks the tree', text: 'Instead of looking yourself, you give find a starting point and a test. It visits every folder below and prints what matches.' },
];
const top: Point = [240, 36];
const kids: [string, number, string][] = [['etc', 52, 'settings'], ['var', 146, 'changing data'], ['home', 240, 'people'], ['tmp', 334, 'scratch paper'], ['usr', 428, 'programs']];

export default function LinuxTree() {
  return (
    <ScenePlayer title="The one tree of a Linux system" steps={steps} height={290}>
      {(s) => {
        const hot = s === 1 ? 0 : s === 2 || s === 5 ? 1 : s === 3 ? 2 : s === 4 ? 3 : -1;
        return (
          <>
            {kids.map(([n, x], i) => <Wire key={n} points={[top, [240, 74], [x, 74], [x, 96]]} on={hot === i} tone={i === 3 ? 'hostile' : 'signal'} />)}
            <Wire points={[[146, 153], [146, 178]]} on={s === 2 || s === 5} base={s >= 2} /><Wire points={[[146, 210], [146, 240]]} on={s === 5} base={s >= 5} />
            <Chip x={214} y={18} w={52} h={34} mono size={18} tone={s === 0 || s === 5 ? 'signal' : 'plain'}>/</Chip>
            {kids.map(([n, x, what], i) => <g key={n}><Chip x={x - 34} y={96} w={68} h={32} mono size={14} tone={hot === i ? (i === 3 ? 'hostile' : 'signal') : 'plain'}>{n}</Chip><T x={x} y={146} size={12} halo>{what}</T></g>)}
            <Show when={s >= 2}><Chip x={112} y={178} w={68} h={32} mono size={14} tone={s === 2 || s === 5 ? 'signal' : 'plain'}>log</Chip></Show>
            <Show when={s >= 5}><Chip x={96} y={240} w={100} h={32} mono size={13} tone={s === 6 ? 'ok' : 'signal'}>auth.log</Chip></Show>
            <Show when={s === 5}><Chip x={222} y={180} w={236} h={30} mono size={12.5} tone="signal">/var/log/auth.log</Chip><T x={340} y={226} size={12.5}>from anywhere</T><Chip x={222} y={238} w={140} h={30} mono size={12.5}>log/auth.log</Chip><T x={372} y={258} anchor="start" size={12.5}>only from /var</T></Show>
            <Show when={s === 3}><Chip x={198} y={178} w={84} h={28} mono size={12}>trainee</Chip><Chip x={198} y={212} w={84} h={28} mono size={12}>f.karim</Chip></Show>
            <Show when={s === 4}><Chip x={272} y={178} w={124} h={30} mono size={12} tone="hostile">.cache/kworkerd</Chip></Show>
            <Flow path={[top, [52, 110], [146, 110], [146, 194], [146, 225]]} show={s === 6} label="find" seconds={2.8} tone="ok" />
            <Show when={s === 6}><Chip x={222} y={180} w={246} h={30} mono size={12} tone="ok">find / -name &quot;auth.log&quot;</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
