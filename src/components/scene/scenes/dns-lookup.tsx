'use client';

import { Chip, Device, Flow, Show, T, Wire, type Point } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A name', text: 'Amara types portal.lanternfish.example. Computers need a number, so the laptop asks its DNS resolver. First it checks its own memory: nothing there.' },
  { title: 'Ask the root', text: 'The resolver does not know either. It asks a root server, which answers: “I do not know, but ask the servers for .example.”' },
  { title: 'Ask the top level', text: 'The .example server says: “I do not know the address, but this server is in charge of lanternfish.example.”' },
  { title: 'Ask the one in charge', text: 'That server, called authoritative, knows the answer: 203.0.113.10.' },
  { title: 'Answer, and remember', text: 'The resolver tells the laptop and keeps the answer for five minutes, its TTL. The next person gets it at once.' },
  { title: 'Why defenders love DNS', text: 'Almost everything starts with a question like this, malware too. The resolver’s log shows which computer asked for which name, and when.' },
];
const L: Point = [52, 150], R: Point = [190, 150], S: Point[] = [[410, 46], [410, 146], [410, 246]];

export default function DnsLookup() {
  return (
    <ScenePlayer title="How a name becomes an address" steps={steps} height={300}>
      {(s) => (
        <>
          <Wire points={[L, R]} on={s === 0 || s >= 4} tone={s >= 4 ? 'ok' : 'signal'} />{S.map((p, i) => <Wire key={i} points={[R, p]} on={s === i + 1} />)}
          <Device at={L} kind="laptop" label="Laptop" tone={s === 4 ? 'ok' : 'friendly'} /><Device at={R} kind="server" label="Resolver" tone={s >= 1 && s <= 3 ? 'signal' : s === 5 ? 'signal' : 'plain'} />
          {['Root', '.example', 'lanternfish'].map((n, i) => <Device key={n} at={S[i]!} kind="database" label={n} tone={s === i + 1 ? 'signal' : 'plain'} />)}
          <Flow path={[L, R]} show={s === 0} label="portal…?" seconds={1.3} />
          {[0, 1, 2].map((i) => <Flow key={i} path={[R, S[i]!]} show={s === i + 1} label="portal…?" seconds={1.2} stay={false} />)}
          {['ask .example', 'ask lanternfish', '203.0.113.10'].map((t, i) => <Flow key={t} path={[S[i]!, [246, 150 + (i - 1) * 34]]} show={s === i + 1} label={t} tone={i === 2 ? 'ok' : 'friendly'} delay={1.3} seconds={1.2} />)}
          <Flow path={[R, L]} show={s === 4} label="203.0.113.10" tone="ok" seconds={1.3} />
          <Show when={s === 4}><Chip x={128} y={220} w={124} mono size={12} tone="ok">kept for 300 s</Chip></Show>
          <Show when={s === 5}><Chip x={14} y={218} w={292} mono size={12} align="start">09:14 .10.14 portal.lanternfish.example</Chip><Chip x={14} y={250} w={292} mono size={12} align="start" tone="hostile">02:14 .30.3 x7f3a9.badname.example</Chip><T x={160} y={210} size={12} weight={600}>DNS log</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
