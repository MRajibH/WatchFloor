'use client';

import { Chip, Flow, Show, T, Tick, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'It looks perfect', text: 'The code is there in seconds, with good names and friendly comments. That tells you about the style. It tells you nothing about the truth.' },
  { title: 'First sieve: does it run?', text: 'Nearly everything runs today. This sieve catches a made-up function or a missing bracket. Most of the real mistakes fall straight through it.' },
  { title: 'Second sieve: is it right?', text: 'Give it data to which you know the answer: an empty file, a damaged line, two attackers. Here the quiet mistakes get stuck, the ones without any error message.' },
  { title: 'Third sieve: is it safe?', text: 'Now read it with the eyes of an attacker. Where does a value from outside go? Is there a key in it? Does every package really exist, and is it the right one?' },
  { title: 'What is left is yours', text: 'You can explain every line, so you may put your name on it. If you cannot, it is not ready, however well it works.' },
  { title: 'The machine as a helper', text: 'Use it for the first version, for tests, for explanations, and for a second opinion. But the judgement stays with you, because you are the one who will be asked at three in the morning.' },
];
const bugs: [string, number][] = [['missing bracket', 1], ['always true', 2], ['silent skip', 2], ['made-up package', 3], ['key inside', 3]];

export default function ReviewSieves() {
  return (
    <ScenePlayer title="Three sieves for code that looks right" steps={steps} height={292}>
      {(s) => (
        <>
          <Zone x={8} y={12} w={118} h={268} title="Written by AI" tone={s === 0 ? 'signal' : 'plain'} />
          {bugs.map(([b, by], i) => <Show key={b} when={s < by || s === 0}><Chip x={16} y={44 + i * 46} w={102} h={32} size={12} tone={s === 0 ? 'plain' : 'hostile'}>{s === 0 ? ['def …', 'if …', 'for …', 'import …', 'return …'][i]! : b}</Chip></Show>)}
          {['runs?', 'right?', 'safe?'].map((t, i) => {
            const on = s >= i + 1;
            const tone: Tone = s === i + 1 ? 'signal' : on ? 'ok' : 'plain';
            const x = 146 + i * 84;
            return (
              <Show key={t} when={s < 5}>
                <rect x={x} y={40} width={10} height={228} rx={3} fill={`var(--${tone === 'plain' ? 'ink-2' : `${tone}-soft`})`} stroke={`var(--${tone === 'plain' ? 'line-strong' : tone})`} strokeWidth="1.6" />
                {Array.from({ length: 3 - i + 1 }, (_, k) => <rect key={k} x={x - 1} y={62 + k * (52 + i * 14)} width={12} height={14 - i * 4} fill="var(--ink-1)" />)}
                <T x={x + 5} y={30} size={13} weight={600} tone={tone}>{t}</T>
              </Show>
            );
          })}
          {[1, 2, 3].map((n) => <Show key={n} when={s >= n && s < 5}>{bugs.filter(([, by]) => by === n).map(([b], k) => <g key={b}><Tick at={[168 + (n - 1) * 84, 92 + k * 60]} good={false} /><T x={166 + (n - 1) * 84} y={114 + k * 60} size={12} anchor="start">{b.split(' ')[0]}</T><T x={166 + (n - 1) * 84} y={128 + k * 60} size={12} anchor="start">{b.split(' ').slice(1).join(' ')}</T></g>)}</Show>)}
          <Zone x={388} y={12} w={84} h={268} title="Yours" tone={s >= 4 ? 'ok' : 'plain'} />
          <Show when={s >= 4}><Tick at={[430, 120]} good /><T x={430} y={154} size={12.5}>you can</T><T x={430} y={170} size={12.5}>explain</T><T x={430} y={186} size={12.5}>every line</T></Show>
          <Flow path={[[126, 244], [386, 244]]} show={s === 4} label="code" tone="ok" seconds={2} stay={false} />
          <Show when={s === 5}>{['first version', 'tests', 'explanations', 'second opinion'].map((t, i) => <Chip key={t} x={146 + (i % 2) * 120} y={92 + Math.floor(i / 2) * 60} w={110} h={36} size={12.5} tone="friendly">{t}</Chip>)}</Show>
        </>
      )}
    </ScenePlayer>
  );
}
