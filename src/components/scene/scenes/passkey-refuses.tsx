'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A page in the middle', text: 'The link leads to a copy of the sign-in page. It looks perfect, because it shows you the real page and passes everything on, in both directions.' },
  { title: 'Password and code', text: 'You type the password and the six digits. The copy hands both to the real page within a second. The code is still valid, so the attacker is in.' },
  { title: 'A push with a number', text: 'The app asks for the number on the screen. That stops people from tapping “yes” out of habit. But the copy shows you the right number, too. It helps only against blind requests.' },
  { title: 'A passkey looks at the address', text: 'Your device has one key for lanternfish.example, and only for that. The browser says: this page is somebody else. There is nothing to type, so there is nothing to steal.' },
  { title: 'On the real page', text: 'The page sends a riddle. Your device signs it after you have shown your finger or your PIN. The key itself never leaves, and your fingerprint is not sent either.' },
  { title: 'The next weakest place', text: 'If the door is strong, somebody tries the window: “Hello, help desk? I have lost my phone.” Whoever gives out new keys must be as careful as the key itself.' },
];

export default function PasskeyRefuses() {
  return (
    <ScenePlayer title="What a fake page can pass on" steps={steps} height={286}>
      {(s) => (
        <>
          <Show when={s < 5}>
            <Wire points={[[86, 84], [213, 84]]} on={s === 1 || s === 2} tone="hostile" base={s < 4} /><Wire points={[[267, 84], [394, 84]]} on={s === 1 || s === 2} tone="hostile" base={s < 4} />
            <Wire points={[[60, 134], [60, 196], [420, 196], [420, 134]]} on={s === 4} tone="ok" base={s === 4} />
            <Device at={[240, 84]} kind="screen" label="Copy" sub="login-check.example" tone={s === 4 ? 'off' : 'hostile'} />
            <Device at={[420, 84]} kind="server" label="Real page" sub="" tone={s === 1 || s === 2 ? 'hostile' : s === 4 ? 'ok' : 'plain'} />
          </Show>
          <Device at={[60, 84]} kind="laptop" label="You" tone={s === 3 || s === 4 ? 'ok' : 'plain'} />
          <Flow path={[[390, 42], [104, 42]]} show={s === 0} label="the real page, passed on" tone="hostile" seconds={2} />
          <Flow path={[[90, 84], [392, 84]]} show={s === 1} label="password" tone="hostile" seconds={2} stay={false} />
          <Flow path={[[90, 84], [392, 84]]} show={s === 1} label="482 913" tone="hostile" seconds={2} delay={0.9} stay={false} />
          <Show when={s === 1} delay={1.6}><Chip x={110} y={172} w={260} h={40} size={13.5} tone="hostile">signed in, as you</Chip></Show>
          <Flow path={[[392, 84], [90, 84]]} show={s === 2} label="number: 57" tone="hostile" seconds={2} stay={false} />
          <Show when={s === 2}><Chip x={24} y={168} w={206} h={34} size={12.5} tone="ok">helps: a request out of nowhere</Chip><Chip x={248} y={168} w={208} h={34} size={12.5} tone="hostile">does not help: a good copy</Chip></Show>
          <Show when={s === 3}>
            <Tick at={[150, 84]} good={false} />
            <Chip x={22} y={160} w={210} h={32} mono size={12} tone="ok">key: lanternfish.example</Chip><Chip x={248} y={160} w={210} h={32} mono size={12} tone="hostile">page: login-check.example</Chip>
            <T x={240} y={222} size={13.5} weight={500}>Not the same. No key is offered.</T>
          </Show>
          <Flow path={[[420, 158], [420, 196], [60, 196], [60, 158]]} show={s === 4} label="riddle" tone="signal" seconds={1.6} stay={false} />
          <Flow path={[[60, 150], [60, 196], [420, 196], [420, 158]]} show={s === 4} label="signature" tone="ok" seconds={1.6} delay={1.8} stay={false} />
          <Show when={s === 4}><T x={240} y={232} size={13}>The key stays on your device, or in your password manager.</T></Show>
          <Show when={s === 5}>
            <Device at={[240, 84]} kind="phone" label="Help desk" tone="signal" /><Device at={[420, 84]} kind="person" label="“You”" tone="hostile" />
            <Wire points={[[394, 84], [267, 84]]} on={s === 5} tone="hostile" />
            {['Call back on the number that HR has', 'A manager or a colleague confirms', 'A new key is reported to the old address'].map((t, i) => <g key={t}><Tick at={[92, 178 + i * 32]} good /><T x={112} y={183 + i * 32} size={13} anchor="start">{t}</T></g>)}
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
