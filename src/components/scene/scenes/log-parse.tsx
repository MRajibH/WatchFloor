'use client';

import { Chip, Move, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One line of text', text: 'For the computer, a log is only text. This line says that someone tried to sign in, and failed.' },
  { title: 'Split it', text: 'The command line.split() cuts the text at every space. One long text becomes four short ones.' },
  { title: 'Give each part a name', text: 'time, user, address, and result are now variables. From here on, you can ask questions about each one.' },
  { title: 'Ask a question', text: 'Is the result FAIL? Yes. So add 1 to the counter that belongs to this address.' },
  { title: 'Next line, please', text: 'The loop does the same with every line in the file. Two hundred or two million, the program does not change.' },
  { title: 'The answer', text: 'At the end, a small table remains. One address stands out. You could not have seen that by reading.' },
];
const parts = [['2027-01-20T03:45:40Z', 'time', 156], ['j.tanaka', 'user', 82], ['192.0.2.150', 'address', 100], ['FAIL', 'result', 54]] as const;
const xs = [14, 176, 264, 370];

export default function LogParse() {
  return (
    <ScenePlayer title="How a program reads a log" steps={steps} height={275}>
      {(s) => (
        <>
          <Show when={s <= 3}>
            <Show when={s === 0}><Chip x={14} y={48} w={452} h={34} mono size={13}>2027-01-20T03:45:40Z j.tanaka 192.0.2.150 FAIL</Chip></Show>
            <Show when={s >= 1}>{parts.map(([t, n, w], i) => <g key={n}><Chip x={xs[i]!} y={48} w={w} h={34} mono size={12} tone={s === 3 && i >= 2 ? 'hostile' : 'signal'}>{t}</Chip><Show when={s >= 2} delay={i * 0.12}><T x={xs[i]! + w / 2} y={104} size={13} mono tone="friendly">{n}</T></Show></g>)}</Show>
            <Show when={s === 3}><Chip x={110} y={144} w={260} h={34} mono tone="ok">failures[192.0.2.150] + 1</Chip></Show>
          </Show>
          <Show when={s === 4}>{Array.from({ length: 7 }, (_, i) => <Move key={i} x={0} y={0}><rect x={24} y={34 + i * 30} width={200} height={16} rx={2} fill={i === 3 ? 'var(--signal-soft)' : 'var(--ink-3)'} stroke={i === 3 ? 'var(--signal)' : 'none'} strokeWidth="1.5" /></Move>)}<path d="M236 132h44m-9-7 9 7-9 7" stroke="var(--signal)" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" /><Chip x={294} y={112} w={166} h={42} mono tone="signal">for line in log:</Chip></Show>
          <Show when={s === 5}>{[['192.0.2.150', 37, 'hostile'], ['10.20.10.27', 9, 'plain'], ['10.20.10.12', 1, 'plain'], ['10.20.10.41', 1, 'plain']].map(([a, n, t], i) => <g key={a as string}><T x={130} y={64 + i * 44} anchor="end" mono size={13} tone={t as 'hostile'}>{a as string}</T><rect x={142} y={50 + i * 44} width={(n as number) * 7.4} height={20} rx={2} fill={t === 'hostile' ? 'var(--hostile)' : 'var(--line-strong)'} /><T x={152 + (n as number) * 7.4} y={65 + i * 44} anchor="start" mono size={13}>{n as number}</T></g>)}</Show>
        </>
      )}
    </ScenePlayer>
  );
}
