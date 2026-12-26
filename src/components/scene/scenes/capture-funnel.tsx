'use client';

import { Chip, Move, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Everything', text: 'You open a capture from the warehouse. Forty thousand packets. Do not start reading at packet 1. Start with a question.' },
  { title: 'Who talks to whom?', text: 'Look at the conversations. Most traffic goes to addresses you know. One does not: 198.51.100.66.' },
  { title: 'Filter', text: 'Show only that address: ip.addr == 198.51.100.66. Forty thousand packets become sixty.' },
  { title: 'Look for a rhythm', text: 'The connections start every 300 seconds, almost to the second, and all are small. People are never this regular. Programs are.' },
  { title: 'Follow one', text: 'Open one conversation from start to finish. What was asked, what was answered, and which name was looked up just before?' },
  { title: 'Say what you know', text: 'Write down the fact, the evidence, and how sure you are. “This computer contacts an unknown address every 300 seconds, day and night.” That sentence is your result.' },
];
const bars = [70, 46, 88, 58, 97, 40, 76, 62, 84, 50, 72, 92, 44, 66, 80];

export default function CaptureFunnel() {
  return (
    <ScenePlayer title="From forty thousand packets to one sentence" steps={steps} height={280}>
      {(s) => (
        <>
          <Show when={s === 0}>{Array.from({ length: 108 }, (_, i) => <rect key={i} x={20 + (i % 18) * 24.6} y={56 + Math.floor(i / 18) * 27} width={19} height={9} rx={1.5} fill="var(--line-strong)" />)}</Show>
          <Show when={s === 1}>{[['10.20.20.53', 'DNS', 0.55], ['203.0.113.10', 'our portal', 0.95], ['10.20.20.20', 'files', 0.72], ['198.51.100.66', 'unknown', 0.12]].map(([ip, n, w], i) => <g key={ip as string}><T x={140} y={80 + i * 42} anchor="end" mono size={12.5} tone={i === 3 ? 'hostile' : undefined}>{ip as string}</T><rect x={152} y={66 + i * 42} width={(w as number) * 220} height={20} rx={2} fill={i === 3 ? 'var(--hostile)' : 'var(--line-strong)'} /><T x={162 + (w as number) * 220} y={81 + i * 42} anchor="start" size={12.5}>{n as string}</T></g>)}</Show>
          <Show when={s >= 2}><Chip x={20} y={16} w={300} h={30} mono align="start" tone={s === 2 ? 'signal' : 'plain'}>ip.addr == 198.51.100.66</Chip><T x={336} y={36} size={13} mono anchor="start">{'40,000 > 60'}</T></Show>
          <Show when={s === 2 || s === 3}><path d="M24 190H460" stroke="var(--line-strong)" />{Array.from({ length: 8 }, (_, i) => <g key={i}><Move y={s === 3 ? 0 : (i % 3) * 5 - 5} x={s === 3 ? 0 : ((i * 37) % 11) - 5}><rect x={34 + i * 56} y={150} width={14} height={40} rx={2} fill="var(--hostile)" /></Move></g>)}</Show>
          <Show when={s === 3}>{Array.from({ length: 7 }, (_, i) => <T key={i} x={69 + i * 56} y={212} size={12} mono>300 s</T>)}<T x={240} y={122} size={13}>small, regular, day and night</T></Show>
          <Show when={s === 4}>{[['DNS', 'who is cdn-sync.example?', 'friendly'], ['answer', '198.51.100.66', 'friendly'], ['POST', '/ping  id=LF-WH-003', 'hostile'], ['200', 'sleep 300', 'hostile']].map(([a, b, t], i) => <g key={a}><Chip x={40} y={66 + i * 48} w={74} h={34} mono tone={t as 'friendly'}>{a}</Chip><Chip x={122} y={66 + i * 48} w={300} h={34} mono align="start">{b}</Chip></g>)}</Show>
          <Show when={s === 5}>{['Fact: LF-WH-003 contacts 198.51.100.66', 'Evidence: 60 packets, every 300 s, for 6 h', 'Sure? High: no known program does this'].map((t, i) => <Chip key={t} x={40} y={74 + i * 54} w={400} h={38} align="start" tone="ok">{t}</Chip>)}</Show>
          <Show when={s === 0}><g transform="translate(0 236)">{bars.map((b, i) => <rect key={i} x={24 + i * 29} y={30 - b * 0.28} width={22} height={b * 0.28} fill="var(--ink-3)" />)}</g><T x={240} y={36} size={14}>40,000 packets</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
