'use client';

import { Chip, Device, Flow, Move, Show, T, Tick, Wire, ink } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'In, and never back', text: 'A hash function is a mill. A password goes in, and a fingerprint comes out. You cannot turn flour back into grain. So a website can store the flour and throw the grain away.' },
  { title: 'The thief does not go back', text: 'Somebody steals the table. They do not turn the mill backwards. They put a popular word in at the front and compare what comes out. And then the next word.' },
  { title: 'Same word, same flour', text: 'Two users have the same password, and the table shows it. Break one, and you have both. A thief can even prepare a list of fingerprints for all popular words, at home.' },
  { title: 'A pinch of salt', text: 'Every user gets a random value, which goes into the mill with the password. Now the same word gives two different results, and no prepared list fits.' },
  { title: 'A slow mill', text: 'The last trick: go around 600,000 times. You wait for a part of a second when you sign in. Whoever wants to try a billion words waits for each of them.' },
];

const Row = ({ y, user, salt, hash, tone }: { y: number; user: string; salt?: string; hash: string; tone?: 'hostile' | 'ok' }) => (
  <>
    <T x={244} y={y} size={12.5} anchor="start">{user}</T>
    {salt && <T x={306} y={y} size={12} mono anchor="start" tone="ok">{salt}</T>}
    <T x={376} y={y} size={12} mono anchor="start" tone={tone}>{hash}</T>
  </>
);

export default function SlowMill() {
  return (
    <ScenePlayer title="How a password is stored" steps={steps} height={280}>
      {(s) => (
        <>
          <Show when={s < 4}>
            <Wire points={[[36, 84], [96, 84]]} on={s < 4} tone={s === 1 ? 'hostile' : 'signal'} /><Wire points={[[146, 84], [222, 84]]} on={s < 4} tone={s === 1 ? 'hostile' : 'signal'} />
            <Device at={[121, 84]} kind="chip" label="Mill" tone={s === 1 ? 'hostile' : 'signal'} />
            <rect x={232} y={34} width={232} height={122} rx={5} fill="var(--ink-0)" stroke="var(--line-strong)" />
            <T x={244} y={54} size={12} anchor="start" tone="off">user</T>
            <Show when={s === 3}><T x={306} y={54} size={12} anchor="start" tone="ok">salt</T></Show>
            <T x={376} y={54} size={12} anchor="start" tone="off">fingerprint</T>
          </Show>
          <Flow path={[[50, 84], [118, 84]]} show={s === 0} label="harbour1" seconds={1} stay={false} />
          <Flow path={[[126, 84], [300, 84]]} show={s === 0} label="c90b2e…" delay={1.1} seconds={1} stay={false} />
          <Show when={s === 0} delay={2}><Row y={82} user="gate3" hash="c90b2e…" /></Show>
          <Show when={s === 0}><Wire points={[[222, 200], [60, 200]]} on={s === 0} tone="hostile" dashed base={false} /><Tick at={[141, 200]} good={false} /><T x={141} y={230} size={13}>There is no way back.</T></Show>
          <Show when={s === 1 || s === 2}><Row y={82} user="gate3" hash="c90b2e…" tone={s === 2 || s === 1 ? 'hostile' : undefined} /><Row y={108} user="g.lind" hash="a94105…" /><Row y={134} user="m.novak" hash="c90b2e…" tone={s === 2 ? 'hostile' : undefined} /></Show>
          <Flow path={[[50, 84], [118, 84]]} show={s === 1} label="sunshine" tone="hostile" seconds={0.8} stay={false} />
          <Flow path={[[50, 84], [118, 84]]} show={s === 1} label="dragon" tone="hostile" delay={0.9} seconds={0.8} stay={false} />
          <Flow path={[[50, 84], [118, 84]]} show={s === 1} label="harbour1" tone="hostile" delay={1.8} seconds={0.8} stay={false} />
          <Show when={s === 1} delay={2.8}><Chip x={110} y={190} w={260} h={34} size={13} tone="hostile">harbour1 gives c90b2e… Found.</Chip></Show>
          <Show when={s === 2}><Chip x={80} y={190} w={320} h={34} size={13} tone="hostile">gate3 and m.novak: one guess opens both</Chip></Show>
          <Show when={s === 3}><Row y={82} user="gate3" salt="7f1c…" hash="e4d077…" tone="ok" /><Row y={108} user="g.lind" salt="02ba…" hash="1b9e5a…" /><Row y={134} user="m.novak" salt="d85e…" hash="93c6f1…" tone="ok" /></Show>
          <Show when={s === 3}><Chip x={14} y={184} w={226} h={30} mono size={12} tone="ok">7f1c… + harbour1 = e4d077…</Chip><Chip x={250} y={184} w={216} h={30} mono size={12} tone="ok">d85e… + harbour1 = 93c6f1…</Chip><T x={240} y={240} size={13}>The salt is no secret. It stands beside the fingerprint.</T></Show>
          <Show when={s === 4}>
            <T x={24} y={50} size={13} anchor="start" weight={500}>Trying the same list of words</T>
            <T x={24} y={88} size={12.5} anchor="start">Once around</T><Move><rect x={150} y={74} width={6} height={20} rx={2} fill={ink.hostile} /></Move><T x={166} y={89} size={13} anchor="start" tone="hostile">1 day</T>
            <T x={24} y={130} size={12.5} anchor="start">600,000 times</T><rect x={150} y={116} width={300} height={20} rx={2} fill={ink.ok} /><path d="M438 110l-8 32M450 110l-8 32" stroke="var(--ink-1)" strokeWidth="4" />
            <T x={150} y={160} size={13} anchor="start" tone="ok">600,000 days, about 1,600 years</T>
            <Chip x={60} y={194} w={360} h={34} size={13}>and your own sign-in: a part of a second</Chip>
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
