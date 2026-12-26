'use client';

import { Chip, Device, Flow, Show, T, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Normal Monday', text: 'Lanternfish has laptops, a file server, and backups. Farhan, a developer, reads email. Nothing is wrong yet.' },
  { title: 'Homework', text: 'The attackers read the company website and job posts. They learn who works there and which software is in use. This leaves almost no trace.' },
  { title: 'The message', text: 'Farhan gets a text message that looks like it comes from IT: “Confirm your sign-in today or lose access.” The page it opens is fake.' },
  { title: 'Inside', text: 'The attackers sign in as Farhan. To the system it looks like an ordinary sign-in with the right password.' },
  { title: 'Staying in', text: 'They install a small program on the workstation that calls home every five minutes. Now they no longer need the password.' },
  { title: 'Moving', text: 'They find an administrator password saved in an old script and use it to reach the file server.' },
  { title: 'Stealing', text: 'For three nights they copy customer files out, slowly, so that nobody notices the extra traffic.' },
  { title: 'Locking', text: 'On Friday evening they delete the backups they can reach, encrypt the server, and ask for money. This is the first moment most people notice.' },
  { title: 'Where it could have stopped', text: 'A passkey, a clean script, an alert on night traffic, or one offline backup. Any single one would have broken the chain.' },
];

export default function BreachStory() {
  return (
    <ScenePlayer title="One breach from start to finish" steps={steps} height={300}>
      {(s) => (
        <>
          <Zone x={150} y={14} w={318} h={272} title="Lanternfish" />
          <Wire points={[[80, 80], [205, 80]]} on={s >= 3 && s < 8} base={s >= 2} tone="hostile" />
          <Wire points={[[257, 80], [385, 80]]} on={s >= 5 && s < 8} tone="hostile" />
          <Wire points={[[410, 122], [410, 190]]} on={s === 7} tone="hostile" />
          <Wire points={[[385, 95], [230, 215], [80, 215]]} on={s === 6 || s === 7} base={s >= 6} tone="hostile" />
          <Device at={[55, 80]} kind="person" label="Attackers" tone={s === 0 ? 'off' : 'hostile'} />
          <Device at={[231, 80]} kind="laptop" label="Farhan" tone={s >= 3 && s < 8 ? 'hostile' : s === 8 ? 'ok' : 'plain'} />
          <Device at={[410, 80]} kind="server" label="File server" tone={s >= 5 && s < 8 ? 'hostile' : s === 8 ? 'ok' : 'plain'} />
          <Device at={[410, 215]} kind="disk" label="Backups" tone={s === 7 ? 'off' : s === 8 ? 'ok' : 'plain'} />
          <Flow path={[[180, 45], [80, 70]]} show={s === 1} label="job posts" stay={false} seconds={1.6} />
          <Flow path={[[80, 80], [203, 80]]} show={s === 2} label="text" tone="hostile" stay={false} seconds={1.4} />
          <Flow path={[[203, 80], [80, 80]]} show={s === 2} label="password" tone="hostile" delay={1.7} seconds={1.4} stay={false} />
          <Flow path={[[80, 80], [203, 80]]} show={s === 3} label="sign-in" tone="hostile" />
          {[0, 1, 2].map((i) => <Flow key={i} path={[[203, 80], [80, 80]]} show={s === 4} tone="hostile" delay={i * 0.8} seconds={0.9} stay={false} />)}
          <Flow path={[[257, 80], [383, 80]]} show={s === 5} label="admin" tone="hostile" seconds={1.3} stay={false} />
          {[0, 1, 2, 3].map((i) => <Flow key={i} path={[[385, 95], [230, 215], [85, 215]]} show={s === 6} tone="hostile" delay={i * 0.45} seconds={1.7} stay={false}><path d="M-6-8H3l4 4v12H-7V-8z" fill="var(--hostile-soft)" stroke="var(--hostile)" strokeWidth="1.5" /></Flow>)}
          <Show when={s >= 6 && s < 8}><Chip x={14} y={202} w={64} tone="hostile" size={12}>files</Chip></Show>
          <Show when={s === 7}><Chip x={262} y={150} w={122} tone="hostile" size={12.5}>pay to get it back</Chip></Show>
          <Show when={s === 8}>
            <Chip x={90} y={42} w={96} tone="ok" size={12}>passkey</Chip>
            <Chip x={270} y={28} w={102} tone="ok" size={12}>clean script</Chip>
            <Chip x={172} y={150} w={118} tone="ok" size={12}>night traffic alert</Chip>
            <Chip x={262} y={228} w={108} tone="ok" size={12}>offline backup</Chip>
            <T x={57} y={176} size={12}>stopped here</T>
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
