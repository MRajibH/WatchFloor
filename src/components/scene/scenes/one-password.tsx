'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One password, three doors', text: 'Someone uses the same password for a small shoe shop, their email, and their bank. It is easy to remember, and it is long, so it feels safe.' },
  { title: 'The shop is hacked', text: 'The shoe shop is attacked and its list of emails and passwords is stolen. The person did nothing wrong here.' },
  { title: 'The list is tried everywhere', text: 'Attackers feed the list to a program that tries each pair on hundreds of other sites. This is called credential stuffing.' },
  { title: 'Email falls first', text: 'The password also opens the email account. With email, an attacker can press “forgot password” on almost every other site.' },
  { title: 'Different passwords', text: 'Now imagine a password manager made a different password for each site. The stolen one opens nothing but the shoe shop.' },
  { title: 'And a second lock', text: 'Add a passkey or MFA to the email account. Even the right password is no longer enough. Two habits, and the chain is broken twice.' },
];

export default function OnePassword() {
  const y = [55, 145, 235];
  return (
    <ScenePlayer title="Why one password for everything is dangerous" steps={steps} height={290}>
      {(s) => {
        const safe = s >= 4;
        return (
          <>
            <Wire points={[[85, 145], [180, 145]]} on={s >= 1} base={s >= 1} tone="hostile" />
            {y.map((v, i) => <Wire key={v} points={[[236, 145], [355, v]]} on={s === 2 || s === 3 || (safe && i === 0)} base={s >= 2} tone="hostile" />)}
            <Device at={[380, y[0]!]} kind="box" label="Shoe shop" tone={s >= 1 ? 'hostile' : 'plain'} />
            <Device at={[380, y[1]!]} kind="mail" label="Email" tone={s === 3 ? 'hostile' : safe ? 'ok' : 'plain'} />
            <Device at={[380, y[2]!]} kind="lock" label="Bank" tone={s === 3 ? 'hostile' : safe ? 'ok' : 'plain'} />
            <Show when={s >= 1}><Device at={[60, 145]} kind="person" label="Attacker" tone="hostile" /></Show>
            <Show when={s >= 1}><Device at={[208, 145]} kind="file" label="Stolen list" tone="hostile" /></Show>
            {y.map((v, i) => <Flow key={`${v}${safe}`} path={[[236, 145], [352, v]]} show={s === 2 || (s === 4 && i > 0)} label="key" tone="hostile" delay={i * 0.15} stay={false} />)}
            <Show when={!safe}>{y.map((v) => <Chip key={v} x={412} y={v - 13} w={62} mono size={12}>same</Chip>)}</Show>
            <Show when={safe}>{y.map((v, i) => <Chip key={v} x={412} y={v - 13} w={62} mono size={12} tone={i ? 'ok' : 'plain'}>{['aB4…', 'x9Q…', 'mT2…'][i]}</Chip>)}</Show>
            <Show when={safe}><Tick at={[300, 145]} good={false} /><Tick at={[300, 193]} good={false} /></Show>
            <Show when={s === 5}><Chip x={250} y={98} w={98} tone="ok" size={12}>+ passkey</Chip></Show>
            <Show when={s === 0}><T x={150} y={150} size={14}>One password opens all three</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
