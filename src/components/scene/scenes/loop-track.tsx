'use client';

import { Chip, Flow, Show, T, Tick, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A list and a question', text: 'Five accounts, each with a number of failed sign-ins. For every one of them, the same question must be answered: how bad is it?' },
  { title: 'The loop takes the first', text: 'for user, count in attempts: takes one pair from the list. Inside the loop, user and count stand for this one pair.' },
  { title: 'The first test that fits wins', text: 'Is 212 at least 20? Yes, so it goes to “high”. Python does not even look at the other branches.' },
  { title: 'Next one, please', text: 'The loop comes back by itself. 9 is not at least 20, so if says no. But it is at least 5, so elif says yes.' },
  { title: 'And everything else', text: 'else catches what is left. 1 is neither, so it goes to “low”. Nothing can fall through.' },
  { title: 'The order matters', text: 'If you asked “at least 5?” first, 212 would fit at once and land in “medium”. Ask for the biggest first, or the rule is wrong without any error.' },
];
const items: [string, number][] = [['admin', 212], ['f.karim', 9], ['a.okafor', 1], ['root', 48], ['l.moreau', 0]];
const level = (n: number) => (n >= 20 ? 0 : n >= 5 ? 1 : 2);
const names = ['high', 'medium', 'low'];
const tones: Tone[] = ['hostile', 'signal', 'ok'];
const tests = ['if count >= 20', 'elif count >= 5', 'else'];

export default function LoopTrack() {
  return (
    <ScenePlayer title="One rule, for everyone in the list" steps={steps} height={290}>
      {(s) => {
        const at = s === 1 || s === 2 ? 0 : s === 3 ? 1 : s === 4 ? 2 : -1;
        const done = s === 2 ? 1 : s === 3 ? 2 : s >= 4 ? (s === 5 ? 5 : 3) : 0;
        const now = at >= 0 ? level(items[at]![1]) : -1;
        const show = s >= 2 && s <= 4;
        return (
          <>
            <T x={14} y={22} size={13} weight={600} anchor="start">attempts</T>
            {items.map(([u, n], i) => <Chip key={u} x={14} y={32 + i * 48} w={122} h={34} mono size={12.5} tone={i === at ? 'signal' : 'plain'}>{`${u} ${n}`}</Chip>)}
            <T x={236} y={22} size={13} weight={600}>the rule</T>
            {tests.map((t, i) => <g key={t}><Chip x={172} y={44 + i * 80} w={128} h={38} mono size={12.5} tone={show && i === now ? tones[i]! : s === 5 ? 'signal' : 'plain'}>{t}</Chip><Show when={show && i < now}><Tick at={[300, 44 + i * 80]} good={false} /></Show><Show when={show && i === now}><Tick at={[300, 44 + i * 80]} good /></Show></g>)}
            {names.map((n, i) => <g key={n}><Zone x={334} y={22 + i * 86} w={136} h={78} title={n} tone={show && i === now ? tones[i]! : 'plain'} />{items.slice(0, done).filter(([, c]) => level(c) === i).map(([u], k) => <T key={u} x={346} y={62 + i * 86 + k * 17} size={12.5} mono anchor="start">{u}</T>)}</g>)}
            {[2, 3, 4].map((n) => { const i = n - 2; return <Flow key={n} path={[[138, 49 + i * 48], [172, 63 + i * 80], [300, 63 + i * 80], [352, 84 + i * 86]]} show={s === n} tone={tones[i]!} seconds={1.6} stay={false} />; })}
            <Show when={s === 5}><T x={236} y={278} size={12.5}>biggest number first</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
