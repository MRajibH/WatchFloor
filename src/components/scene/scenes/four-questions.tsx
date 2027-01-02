'use client';

import { Chip, Move, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const flaws = [
  { name: 'Test database', cvss: '9.8', a: [false, false, true, true], due: '60 days' },
  { name: 'VPN gateway', cvss: '9.3', a: [true, true, true, true], due: '3 days' },
  { name: 'Laptops', cvss: '7.8', a: [true, false, false, true], due: '3 days' },
  { name: 'Webmail', cvss: '6.1', a: [true, true, false, false], due: '14 days' },
];
/** The place of each flaw once the questions are answered. */
const order = [3, 0, 1, 2];
const steps = [
  { title: 'Sorted by the score', text: 'The scanner puts the highest number on top: 9.8, a computer for tests. Whoever works from the top down begins there.' },
  { title: 'Is it used in attacks?', text: 'This question weighs the most, because it is not about “could” but about “does”. The KEV list answers it. Three of our four are on it, and the 9.8 is not.' },
  { title: 'Can they reach it?', text: 'Is it open to the internet? Nobody can look this up for you. Only you know your own network. Here, a good list of your computers pays for itself.' },
  { title: 'Can a script do it?', text: 'If a machine can carry out every step, then nobody has to choose you. You are simply next in line.' },
  { title: 'Do they get everything?', text: 'Full control, or only a part? On the laptops, this flaw turns a small foothold into the whole computer.' },
  { title: 'The same list, in a new order', text: 'The VPN and the laptops this week, the webmail within two weeks. The 9.8 has gone to the end, and you can explain why in one sentence.' },
];
const asks = ['used?', 'reachable?', 'script?', 'full?'];

export default function FourQuestions() {
  return (
    <ScenePlayer title="Four questions beat one number" steps={steps} height={282}>
      {(s) => (
        <>
          <T x={16} y={28} size={12.5} anchor="start" weight={500}>Flaw</T><T x={158} y={28} size={12.5} weight={500} tone={s === 0 ? 'signal' : undefined}>CVSS</T>
          {asks.map((t, i) => <Show key={t} when={s > i} from={0}><T x={212 + i * 58} y={28} size={12} weight={s === i + 1 ? 700 : 400} tone={s === i + 1 ? 'signal' : undefined}>{t}</T></Show>)}
          <Show when={s === 5}><T x={442} y={28} size={12.5} weight={500}>due</T></Show>
          {flaws.map((f, i) => (
            <Move key={f.name} y={42 + (s === 5 ? order[i]! : i) * 58} delay={s === 5 ? i * 0.12 : 0}>
              <rect x={8} y={0} width={464} height={48} rx={4} fill="var(--ink-0)" stroke={s === 0 && i === 0 ? 'var(--signal)' : s === 5 && order[i]! < 2 ? 'var(--hostile)' : 'var(--line-strong)'} strokeWidth={(s === 0 && i === 0) || (s === 5 && order[i]! < 2) ? 2 : 1} />
              <T x={18} y={29} size={13.5} anchor="start" weight={500}>{f.name}</T>
              <T x={158} y={29} size={15} mono weight={600} tone={s === 0 ? 'signal' : undefined}>{f.cvss}</T>
              {f.a.map((yes, k) => <Show key={k} when={s > k}><g transform={`translate(${212 + k * 58} 24)`}>{yes ? <><path d="M0-11L11 8H-11z" fill="var(--hostile)" /><path d="M0-5v6M0 4.6v.4" stroke="var(--ink-0)" strokeWidth="2" strokeLinecap="round" /></> : <path d="M-7 0H7" stroke="var(--text-3)" strokeWidth="2.4" strokeLinecap="round" />}</g></Show>)}
              <Show when={s === 5}><Chip x={412} y={10} w={56} h={28} size={12.5} tone={f.due === '3 days' ? 'hostile' : f.due === '14 days' ? 'signal' : 'plain'}>{f.due}</Chip></Show>
            </Move>
          ))}
        </>
      )}
    </ScenePlayer>
  );
}
