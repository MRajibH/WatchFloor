'use client';

import { Chip, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Start with a table', text: 'A query begins with the name of a table: SigninEvents. Imagine all of its rows, one for each sign-in.' },
  { title: 'where keeps some rows', text: 'The | sign hands the rows to the next step. where lets only matching rows through. Here, only the failures remain.' },
  { title: 'summarize counts', text: 'summarize count() by Address makes one pile for each address and counts it. Many rows become a few.' },
  { title: 'sort puts the biggest first', text: 'sort by count_ desc. The address you should look at is now at the top.' },
  { title: 'Change one word', text: 'Replace count() with dcount(User). Now you count different users. One address tried 37 people, once each. That is not a forgotten password.' },
  { title: 'Read it like a sentence', text: 'Take the sign-ins, keep the failures, count different users for each address, biggest first. If you can say it, you can write it.' },
];
const rows = Array.from({ length: 24 }, (_, i) => ({ x: 24 + (i % 6) * 40, y: 62 + Math.floor(i / 6) * 32, bad: [1, 4, 6, 9, 10, 13, 15, 18, 21, 22].includes(i), evil: [1, 6, 9, 10, 15, 18, 21].includes(i) }));
const query = ['SigninEvents', '| where Result == "failure"', '| summarize count() by Address', '| sort by count_ desc'];

export default function KqlPipeline() {
  return (
    <ScenePlayer title="A query is a row of small steps" steps={steps} height={290}>
      {(s) => {
        const piles = s === 4 || s === 5 ? [['192.0.2.150', 37], ['10.20.10.27', 1], ['10.20.10.12', 1]] : s === 3 ? [['192.0.2.150', 37], ['10.20.10.27', 9], ['10.20.10.12', 1]] : [['10.20.10.12', 1], ['192.0.2.150', 37], ['10.20.10.27', 9]];
        return (
          <>
            {query.map((q, i) => <Show key={i} when={s >= i}><Chip x={268} y={40 + i * 44} w={204} h={34} mono size={12} align="start" tone={s === i || (s === 4 && i === 2) ? 'signal' : 'plain'}>{i === 1 ? '| where Result == "fail…"' : i === 2 ? (s >= 4 ? '| summarize dcount(User)…' : '| summarize count() by …') : i === 3 && s >= 4 ? '| sort by dcount_User desc' : q}</Chip></Show>)}
            <Show when={s < 2}>{rows.map((r, i) => <rect key={i} x={r.x} y={r.y} width={32} height={20} rx={2.5} fill={r.bad ? 'var(--hostile-soft)' : 'var(--ink-3)'} stroke={r.bad ? 'var(--hostile)' : 'var(--line-strong)'} strokeWidth={r.bad ? 1.8 : 1} opacity={s === 1 && !r.bad ? 0.13 : 1} />)}<T x={140} y={210} size={13}>{s === 0 ? 'one box is one sign-in' : 'only the failures'}</T></Show>
            <Show when={s >= 2}>{piles.map(([a, n], i) => <g key={a as string}><T x={16} y={72 + i * 56} anchor="start" mono size={12.5} tone={a === '192.0.2.150' && s >= 3 ? 'hostile' : undefined}>{a as string}</T><rect x={16} y={80 + i * 56} width={Math.max(4, (n as number) * 5)} height={16} rx={2} fill={a === '192.0.2.150' && s >= 3 ? 'var(--hostile)' : 'var(--line-strong)'} /><T x={26 + (n as number) * 5} y={93 + i * 56} anchor="start" mono size={13}>{n as number}</T></g>)}</Show>
            <Show when={s >= 4}><T x={134} y={246} size={13} tone="hostile" weight={600}>37 different people</T></Show>
            <Show when={s === 5}><Chip x={268} y={226} w={204} h={34} tone="ok">if you can say it, write it</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
