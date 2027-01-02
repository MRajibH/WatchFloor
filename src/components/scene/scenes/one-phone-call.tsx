'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Half a minute of a voice', text: 'Ingrid spoke at a trade fair, and the video is public. A short recording is enough today to imitate a voice well enough for a phone call.' },
  { title: 'The call', text: 'Amara’s phone rings. It is Ingrid’s voice, a little hurried. A crane must be paid today: 48,600. “And please, not a word to anybody yet.”' },
  { title: 'Four levers', text: 'The boss is calling, so you obey. It is urgent, so you do not think. It is secret, so you ask nobody. And it is flattering to be trusted. The voice is only the packaging.' },
  { title: 'She hangs up', text: 'Amara says: “I will call you back in a minute.” Then she does not use the number on the display. She uses the one in her own list.' },
  { title: 'The second channel', text: 'The real Ingrid answers, in a meeting, a bit confused. No crane. No payment. The whole attack ends here, and it cost two minutes.' },
  { title: 'A rule, and not courage', text: 'From now on it is written down: every new account and every urgent payment is checked by a call back, and released by a second person. So nobody has to be brave when the boss calls.' },
];

export default function OnePhoneCall() {
  return (
    <ScenePlayer title="A call from the boss" steps={steps} height={286}>
      {(s) => (
        <>
          <Wire points={[[88, 76], [213, 76]]} on={s === 1 || s === 2} tone="hostile" base={s < 3} />
          <Wire points={[[267, 76], [394, 76]]} on={s >= 4} tone="ok" base={s >= 3} />
          <Device at={[60, 76]} kind="person" label="Caller" tone={s < 3 ? 'hostile' : 'off'} />
          <Device at={[240, 76]} kind="phone" label="Amara" tone={s >= 4 ? 'ok' : s === 3 ? 'signal' : 'plain'} />
          <Device at={[420, 76]} kind="person" label="Ingrid" tone={s >= 4 ? 'ok' : 'plain'} />
          <Flow path={[[394, 30], [62, 30]]} show={s === 0} label="public video" tone="signal" seconds={2.2} />
          <Flow path={[[88, 76], [212, 76]]} show={s === 1} label="“pay today”" tone="hostile" seconds={1.5} stay={false} />
          <Show when={s === 1}><Chip x={92} y={148} w={296} h={44} size={13.5} tone="hostile">“Not a word to anybody yet, please.”</Chip></Show>
          <Show when={s === 2}>{[['the boss', 'I obey'], ['today', 'I do not think'], ['secret', 'I ask nobody'], ['trust', 'I feel proud']].map(([a, b], i) => <g key={a}><Chip x={14 + i * 115} y={148} w={107} h={32} size={13} tone="hostile">{a}</Chip><path d={`M${67 + i * 115} 184v16m-5-6l5 6 5-6`} stroke="var(--hostile)" strokeWidth="1.8" fill="none" /><T x={67 + i * 115} y={220} size={12.5}>{b}</T></g>)}</Show>
          <Show when={s === 3}><Tick at={[150, 76]} good={false} /><Chip x={64} y={148} w={352} h={44} size={13.5} tone="signal">“I will call you back in a minute.”</Chip><T x={240} y={222} size={12.5}>The number comes from her own list, not from the caller.</T></Show>
          <Flow path={[[268, 76], [392, 76]]} show={s === 4} label="call back" tone="ok" seconds={1.3} stay={false} />
          <Show when={s === 4} delay={1}><Chip x={104} y={148} w={272} h={44} size={13.5} tone="ok">“Which crane? I am in a meeting.”</Chip></Show>
          <Show when={s === 5}>
            <Zone x={40} y={140} w={400} h={130} title="New bank account, or urgent payment" tone="ok" />
            {['Call back on a number that we already have', 'A second person releases the payment', 'No exception, not even for Ingrid'].map((t, i) => <g key={t}><Tick at={[64, 182 + i * 30]} good /><T x={84} y={187 + i * 30} size={13} anchor="start">{t}</T></g>)}
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
