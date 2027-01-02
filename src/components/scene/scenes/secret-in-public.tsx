'use client';

import { Chip, Device, Flow, Show, T, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Two numbers for everybody', text: 'You and the server have never met. You agree on two numbers, aloud, and the listener writes them down: 23 and 5. All calculations go around like a clock with 23 hours.' },
  { title: 'One secret each', text: 'Now each side thinks of a number and tells nobody. You take 6, and the server takes 15.' },
  { title: 'Calculate, and say it aloud', text: 'You calculate 5 to the power of 6, on the clock of 23. That is 8. The server gets 19 in the same way. Both results go over the line, and the listener writes them down.' },
  { title: 'The same number appears', text: 'You take the 19 to the power of your 6, and the server takes your 8 to the power of its 15. Both get 2. This is the shared key, and it was never on the line.' },
  { title: 'And the listener?', text: 'The listener knows 23, 5, 8, and 19. To get on, they must find out which power of 5 gives 8. With 23 that is done in a minute. With numbers of hundreds of digits, no ordinary computer can do it.' },
  { title: 'What is missing', text: 'You now share a secret, but with whom? A stranger in the middle can do this with both sides and read everything. So the server must also prove who it is. That is the next lesson.' },
];

export default function SecretInPublic() {
  return (
    <ScenePlayer title="A secret, agreed in public" steps={steps} height={300}>
      {(s) => (
        <>
          <Wire points={[[85, 96], [395, 96]]} on={s === 0 || s === 2} tone="signal" base={s < 5} />
          <Device at={[60, 96]} kind="laptop" label="You" tone={s === 3 ? 'ok' : 'plain'} />
          <Device at={[420, 96]} kind="server" label="Server" tone={s === 3 ? 'ok' : 'plain'} />
          <Show when={s < 5}>
            <rect x={142} y={196} width={196} height={84} rx={5} fill="var(--ink-0)" stroke="var(--line-strong)" />
            <T x={154} y={216} size={12.5} anchor="start" weight={500}>The listener’s notes</T>
            <T x={154} y={242} size={14} mono anchor="start">23, 5</T>
          </Show>
          <Show when={s >= 2 && s < 5} delay={s === 2 ? 1.8 : 0}><T x={154} y={266} size={14} mono anchor="start">8, 19</T></Show>
          <Flow path={[[110, 96], [370, 96]]} show={s === 0} label="23 and 5?" seconds={1.3} stay={false} />
          <Flow path={[[370, 96], [110, 96]]} show={s === 0} label="23 and 5." delay={1.4} seconds={1.3} stay={false} />
          <Show when={s >= 1 && s < 5}><Chip x={18} y={28} w={84} h={30} size={13} tone="ok">secret: 6</Chip><Chip x={374} y={28} w={92} h={30} size={13} tone="ok">secret: 15</Chip></Show>
          <Show when={s === 2}><Chip x={112} y={28} w={118} h={30} mono size={12.5}>5^6 → 8</Chip><Chip x={246} y={28} w={118} h={30} mono size={12.5}>5^15 → 19</Chip></Show>
          <Flow path={[[104, 96], [376, 96]]} show={s === 2} label="8" delay={0.5} seconds={1.4} stay={false} />
          <Flow path={[[376, 96], [104, 96]]} show={s === 2} label="19" delay={1.9} seconds={1.4} stay={false} />
          <Show when={s === 3}><Chip x={112} y={28} w={118} h={30} mono size={12.5} tone="ok">19^6 → 2</Chip><Chip x={246} y={28} w={118} h={30} mono size={12.5} tone="ok">8^15 → 2</Chip><Chip x={160} y={120} w={160} h={40} size={15} tone="ok">the key is 2</Chip></Show>
          <Show when={s === 4}><Chip x={112} y={28} w={252} h={30} mono size={12.5} tone="hostile">5 to the power of ? gives 8</Chip><T x={240} y={150} size={13}>Forwards is easy. Backwards is hard.</T></Show>
          <Show when={s === 5}>
            <Wire points={[[85, 96], [215, 96]]} on={s === 5} tone="hostile" /><Wire points={[[265, 96], [395, 96]]} on={s === 5} tone="hostile" />
            <Device at={[240, 96]} kind="person" label="A stranger" tone="hostile" />
            <Chip x={98} y={48} w={104} h={28} size={12.5} tone="hostile">one key here</Chip><Chip x={272} y={48} w={116} h={28} size={12.5} tone="hostile">another one here</Chip>
            <Chip x={70} y={196} w={340} h={36} size={13}>Encrypted twice, and read in the middle</Chip>
            <T x={240} y={260} size={13}>Missing: proof of who is on the other side.</T>
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
