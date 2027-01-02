'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A picture', text: 'Here is the sign of Lanternfish as a small picture of squares. We want to encrypt it, and a stranger will see the result.' },
  { title: 'Every square by itself', text: 'The old way, ECB, locks each block separately. The same square always gives the same result. So the colours are different, and the fish is still there.' },
  { title: 'A fresh stream for everything', text: 'With a modern way and a new nonce, the same square looks different at every place. This is what encrypted data must look like: like nothing.' },
  { title: 'The same noise over two pictures', text: 'If the nonce is used again, the same noise lies over two pictures. Put one over the other, and the noise cancels itself out. What is left is both pictures.' },
  { title: 'The key under the mat', text: 'Perfect encryption, and the key stands in the program code, where everybody with the code can read it. This is the most common mistake of them all.' },
  { title: 'Nobody asks who is there', text: 'A programmer was annoyed by a certificate warning and turned the check off. Now the line is perfectly encrypted, all the way to the stranger.' },
];

const fish = [
  '....................',
  '.......###..........',
  '.....#######.....#..',
  '...###########..##..',
  '..##o############...',
  '..###############...',
  '...###########..##..',
  '.....#######.....#..',
  '.......###..........',
  '....................',
];
const gate = [
  '....................', '..####....####......', '..####....####......', '..####....####......', '..################..', '..################..', '..####....####......', '..####....####......', '..####....####......', '....................',
];
/** Always the same noise, so that the picture does not jump when somebody steps back and forth. */
const noise = (x: number, y: number, seed: number) => { const v = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return v - Math.floor(v); };
type Look = 'plain' | 'blocks' | 'noise' | 'both';
function Picture({ x, y, rows, look, seed = 1, size = 10 }: { x: number; y: number; rows: string[]; look: Look; seed?: number; size?: number }) {
  return (
    <g>
      <rect x={x - 3} y={y - 3} width={20 * size + 6} height={10 * size + 6} rx={3} fill="var(--ink-0)" stroke="var(--line-strong)" />
      {rows.flatMap((row, j) => [...row].map((c, i) => {
        const other = gate[j]![i];
        const fill = look === 'noise' ? 'var(--text)' : look === 'blocks' ? (c === '.' ? 'var(--friendly)' : 'var(--hostile)') : c === 'o' ? 'var(--ink-0)' : c === '#' ? 'var(--signal)' : 'var(--ink-2)';
        const opacity = look === 'noise' ? 0.08 + noise(i, j, seed) * 0.8 : look === 'blocks' ? (c === '.' ? 0.28 : c === 'o' ? 0.2 : 0.75) : 1;
        if (look === 'both') return <rect key={`${i}-${j}`} x={x + i * size} y={y + j * size} width={size - 1} height={size - 1} fill={c !== '.' && other === '#' ? 'var(--text)' : c !== '.' ? 'var(--signal)' : other === '#' ? 'var(--friendly)' : 'var(--ink-2)'} />;
        return <rect key={`${i}-${j}`} x={x + i * size} y={y + j * size} width={size - 1} height={size - 1} fill={fill} opacity={opacity} />;
      }))}
    </g>
  );
}

export default function FishInTheNoise() {
  return (
    <ScenePlayer title="Good mathematics, bad use" steps={steps} height={280}>
      {(s) => (
        <>
          <Show when={s < 3}>
            <Picture x={20} y={66} rows={fish} look="plain" /><T x={120} y={192} size={13}>before</T>
            <T x={240} y={122} size={22} tone="signal">→</T>
            <Show when={s === 0}><rect x={257} y={63} width={206} height={106} rx={3} fill="var(--ink-0)" stroke="var(--line-strong)" strokeDasharray="5 4" /><T x={360} y={121} size={13}>what will a stranger see?</T></Show>
            <Show when={s === 1}><Picture x={260} y={66} rows={fish} look="blocks" /></Show>
            <Show when={s === 2}><Picture x={260} y={66} rows={fish} look="noise" /></Show>
            <T x={360} y={192} size={13}>{s === 0 ? 'after' : s === 1 ? 'every block by itself (ECB)' : 'with a fresh nonce (GCM)'}</T>
          </Show>
          <Show when={s === 1}><Chip x={130} y={220} w={220} h={32} size={13} tone="hostile">You can still see the fish</Chip></Show>
          <Show when={s === 2}><Chip x={130} y={220} w={220} h={32} size={13} tone="ok">Like nothing at all</Chip></Show>
          <Show when={s === 3}>
            <Picture x={18} y={24} rows={fish} look="noise" size={7} /><Picture x={18} y={124} rows={gate} look="noise" size={7} />
            <T x={88} y={112} size={12}>picture 1, nonce 143</T><T x={88} y={212} size={12}>picture 2, nonce 143</T>
            <T x={196} y={124} size={22} tone="signal">→</T>
            <Picture x={232} y={54} rows={fish} look="both" size={11} /><T x={342} y={186} size={13}>one over the other</T>
            <Chip x={90} y={232} w={300} h={32} size={13} tone="hostile">Both pictures are back, without any key</Chip>
          </Show>
          <Show when={s === 4}>
            <rect x={60} y={40} width={360} height={96} rx={5} fill="var(--ink-0)" stroke="var(--line-strong)" />
            <T x={76} y={68} size={12.5} mono anchor="start"># label_client.py</T><T x={76} y={92} size={12.5} mono anchor="start" tone="hostile">KEY = &quot;lanternfish2024&quot;</T><T x={76} y={116} size={12.5} mono anchor="start">box = lock(KEY, message)</T>
            {['in the repository', 'in every copy of the program', 'in every backup'].map((t, i) => <g key={t}><Tick at={[130, 166 + i * 30]} good={false} /><T x={150} y={171 + i * 30} size={13} anchor="start">{t}</T></g>)}
          </Show>
          <Show when={s === 5}>
            <Wire points={[[85, 100], [215, 100]]} on={s === 5} tone="ok" /><Wire points={[[265, 100], [395, 100]]} on={s === 5} tone="ok" />
            <Device at={[60, 100]} kind="server" label="Label client" /><Device at={[240, 100]} kind="person" label="A stranger" tone="hostile" /><Device at={[420, 100]} kind="server" label="Real server" />
            <Chip x={100} y={28} w={280} h={32} mono size={12.5} tone="hostile">verify=False</Chip>
            <Chip x={70} y={200} w={340} h={34} size={13} tone="hostile">Both lines are locked. The stranger has both keys.</Chip>
          </Show>
          <Flow path={[[100, 100], [214, 100]]} show={s === 5} label="order" tone="ok" seconds={1.2} stay={false} />
          <Flow path={[[266, 100], [380, 100]]} show={s === 5} label="order" tone="ok" delay={1.4} seconds={1.2} stay={false} />
        </>
      )}
    </ScenePlayer>
  );
}
