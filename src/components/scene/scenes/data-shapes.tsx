'use client';

import { Chip, Show, T, Tick, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A list keeps the order', text: 'Things in a row, each with a number. The first has the number 0. The same thing may be in it twice. Good for: what happened one after the other.' },
  { title: 'A dictionary has labels', text: 'Each label leads to one value. You do not search, you ask: team_of["n.haddad"]. Good for: looking something up, and counting.' },
  { title: 'A set knows who is in it', text: 'No order, no numbers, and nothing twice. It answers one question very fast: is this in there or not? Good for: who, and how many different ones.' },
  { title: 'Two sets', text: 'On the left is everyone who works here. On the right, every open account. In the middle, all is well.' },
  { title: 'The difference is the finding', text: 'accounts - staff leaves only accounts without a person. Two people left on Sunday, and their accounts are still open.' },
  { title: 'And the other way round', text: 'staff - accounts leaves people without an account. No alarm, only a new colleague who has been waiting since Monday.' },
];
const row = ['a.okafor', 'd.reyes', 'a.okafor'];
const both = ['n.haddad', 'd.reyes', 'f.karim'];

export default function DataShapes() {
  return (
    <ScenePlayer title="Three ways to keep things, and one trick" steps={steps} height={284}>
      {(s) => {
        const sets = s >= 3;
        return (
          <>
            <Show when={!sets}>
              <Zone x={10} y={12} w={148} h={256} title="list [ ]" tone={s === 0 ? 'signal' : 'plain'} />
              {row.map((n, i) => <g key={i}><T x={30} y={72 + i * 48} size={13} mono weight={600} tone={s === 0 ? 'signal' : 'plain'}>{i}</T><Chip x={46} y={52 + i * 48} w={100} h={32} mono size={12.5} tone={s === 0 && i !== 1 ? 'signal' : 'plain'}>{n}</Chip></g>)}
              <T x={84} y={222} size={12.5}>order, and</T><T x={84} y={238} size={12.5}>twice is allowed</T>
              <Zone x={166} y={12} w={148} h={256} title="dictionary { : }" tone={s === 1 ? 'signal' : 'plain'} />
              {[['n.haddad', 'HR'], ['f.karim', 'IT'], ['a.okafor', 'Finance']].map(([k, v], i) => <g key={k}><T x={240} y={58 + i * 54} size={12.5} mono weight={600} tone={s === 1 && i === 0 ? 'signal' : 'plain'}>{k}</T><Chip x={190} y={64 + i * 54} w={100} h={26} mono size={12.5} tone={s === 1 && i === 0 ? 'signal' : 'plain'}>{v}</Chip></g>)}
              <T x={240} y={230} size={12.5}>a label leads</T><T x={240} y={246} size={12.5}>to a value</T>
              <Zone x={322} y={12} w={148} h={256} title="set { }" tone={s === 2 ? 'signal' : 'plain'} />
              <Chip x={336} y={60} w={96} h={30} mono size={12.5} tone={s === 2 ? 'signal' : 'plain'}>a.okafor</Chip><Chip x={360} y={112} w={96} h={30} mono size={12.5} tone={s === 2 ? 'signal' : 'plain'}>d.reyes</Chip>
              <Show when={s === 2}><Tick at={[432, 60]} good /><T x={396} y={176} size={12.5} mono>{'"x" in set?'}</T><T x={396} y={194} size={13} weight={600} mono tone="hostile">False</T></Show>
              <T x={396} y={230} size={12.5}>no order,</T><T x={396} y={246} size={12.5}>nothing twice</T>
            </Show>
            <Show when={sets}>
              <circle cx={180} cy={140} r={112} fill="var(--friendly-soft)" fillOpacity={0.7} stroke="var(--friendly)" strokeWidth={s === 5 ? 3.5 : 1.8} /><circle cx={300} cy={140} r={112} fill="var(--signal-soft)" fillOpacity={0.6} stroke={s === 4 ? 'var(--hostile)' : 'var(--signal)'} strokeWidth={s === 4 ? 3.5 : 1.8} />
              <T x={44} y={32} size={13.5} weight={600}>staff</T><T x={432} y={32} size={13.5} weight={600}>accounts</T>
              {both.map((n, i) => <T key={n} x={240} y={118 + i * 24} size={12.5} mono>{n}</T>)}
              {(['b.cruz', 'v.rossi'] as const).map((n, i) => { const t: Tone = s === 4 ? 'hostile' : 'plain'; return <Chip key={n} x={314} y={104 + i * 40} w={80} h={28} mono size={12.5} tone={t}>{n}</Chip>; })}
              <Chip x={86} y={124} w={86} h={28} mono size={12.5} tone={s === 5 ? 'friendly' : 'plain'}>m.keller</Chip>
              <T x={240} y={276} size={13} mono weight={600} tone={s === 4 ? 'hostile' : s === 5 ? 'friendly' : 'plain'}>{s === 4 ? 'accounts - staff' : s === 5 ? 'staff - accounts' : 'set(staff)   set(accounts)'}</T>
            </Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
