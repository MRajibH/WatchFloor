'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Prove it once', text: 'In the morning, Noor’s laptop proves to the domain controller that it knows the password. The password itself never travels. The laptop only encrypts the time with it.' },
  { title: 'A day pass', text: 'The controller gives back a ticket-granting ticket, or TGT. Think of a day pass for a fair. Only the controller can read it, and it is good for ten hours.' },
  { title: 'A ticket for one door', text: 'Noor wants to open a file. The laptop shows the day pass and asks for a ticket to the file server.' },
  { title: 'Sealed for the service', text: 'The controller encrypts this ticket with a key made from the password of the service. So only that service can open it.' },
  { title: 'At the door', text: 'The file server opens the ticket and reads who Noor is, and which groups Noor is in. It does not need to ask the controller, and it never sees a password.' },
  { title: 'The weak point', text: 'Anyone with an account may ask for a ticket to any service. An attacker asks for svc-labels, takes the ticket home, and guesses the password that sealed it. Nobody notices the guessing.' },
  { title: 'The answer', text: 'A password of 30 random characters cannot be guessed, and AES makes each guess far slower than the old RC4. And the request leaves a trace: event 4769.' },
];

export default function KerberosTickets() {
  return (
    <ScenePlayer title="Kerberos: one password, many tickets" steps={steps} height={300}>
      {(s) => {
        const evil = s >= 5;
        return (
          <>
            <Wire points={[[72, 190], [214, 78]]} on={s <= 3} tone="friendly" /><Wire points={[[78, 208], [402, 208]]} on={s === 4} tone="ok" base={!evil} />
            <Device at={[240, 58]} kind="server" label="Domain controller" labelAbove tone={s <= 3 ? 'signal' : 'plain'} />
            <Device at={[50, 208]} kind={evil ? 'chip' : 'laptop'} label={evil ? 'Attacker' : 'Noor'} tone={evil ? 'hostile' : 'friendly'} />
            <Device at={[430, 208]} kind="database" label={evil ? 'svc-labels' : 'File server'} tone={s === 4 ? 'ok' : s === 5 ? 'hostile' : 'plain'} />
            <Flow path={[[72, 190], [160, 120]]} show={s === 0} label="time, encrypted" />
            <Flow path={[[214, 78], [112, 158]]} show={s === 1} label="TGT" tone="ok" />
            <Flow path={[[72, 190], [160, 120]]} show={s === 2} label="TGT: file server?" seconds={1.4} />
            <Flow path={[[214, 78], [130, 144]]} show={s === 3} label="ticket" tone="ok" seconds={1.4} />
            <Flow path={[[78, 208], [340, 208]]} show={s === 4} label="ticket" tone="ok" seconds={1.6} />
            <Show when={s >= 1 && s <= 4}><Chip x={14} y={262} w={84} h={26} mono size={12} tone="ok">TGT, 10 h</Chip></Show>
            <Show when={s === 4}><Chip x={104} y={262} w={72} h={26} mono size={12} tone="ok">ticket</Chip></Show>
            <Show when={s === 3}><Chip x={292} y={44} w={180} h={28} size={12.5} tone="signal">sealed with the service’s key</Chip></Show>
            <Show when={s === 4} delay={1}><T x={470} y={272} size={12.5} anchor="end">reads: n.haddad, HR-Staff</T></Show>
            <Show when={evil}>
              <Wire points={[[214, 78], [72, 190]]} on tone="hostile" /><Chip x={150} y={132} w={150} h={26} mono size={12} tone="hostile">ticket: svc-labels</Chip>
              <Chip x={118} y={184} w={214} h={26} mono size={12} align="start" tone={s === 5 ? 'hostile' : 'plain'}>{s === 5 ? 'guess: label2019 … open!' : 'guess: 8 billion times …'}</Chip>
              <T x={12} y={270} size={12} anchor="start">with Noor’s account</T><T x={225} y={230} size={12.5}>{s === 5 ? 'at home, without any alarm' : 'at home, without any result'}</T>
            </Show>
            <Show when={s === 5}><Tick at={[348, 197]} good={false} /></Show>
            <Show when={s === 6}><Tick at={[348, 197]} good /><Chip x={292} y={44} w={180} h={28} mono size={12} tone="ok">event 4769 is written</Chip><Chip x={128} y={262} w={222} h={26} size={12.5} tone="ok">30 random characters, AES</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
