'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A normal user', text: 'You are signed in as trainee. You may read your own files and run programs, but you cannot change the system. That is a good thing.' },
  { title: 'root', text: 'The account root may do everything. No check, no question, no undo. That is why nobody should work as root all day.' },
  { title: 'Ask for one command', text: 'With sudo you ask for administrator power for exactly one command: sudo systemctl restart nginx.' },
  { title: 'The list', text: 'sudo checks its rules. On Ubuntu, everyone in the group “sudo” may do this. You are on the list, so the answer is yes.' },
  { title: 'It is written down', text: 'The command runs as root, and one line goes into the log: who, when, and exactly which command. With a shared root password you would never know who it was.' },
  { title: 'So the list is the target', text: 'An intruder who can add an account to this group keeps the key to everything. That is why you check the list, and not only the passwords.' },
];

export default function SudoGate() {
  return (
    <ScenePlayer title="Borrowing power for one command" steps={steps} height={285}>
      {(s) => {
        const evil = s === 5;
        return (
          <>
            <Wire points={[[82, 86], [214, 86]]} on={s >= 2} tone={evil ? 'hostile' : 'signal'} /><Wire points={[[266, 86], [384, 86]]} on={s >= 4} tone={evil ? 'hostile' : 'ok'} />
            <Device at={[56, 86]} kind="person" label={evil ? 'sysupdate' : 'trainee'} tone={evil ? 'hostile' : s === 0 ? 'signal' : 'friendly'} />
            <Device at={[240, 86]} kind="badge" label="sudo" tone={s === 2 || s === 3 ? 'signal' : 'plain'} />
            <Device at={[410, 86]} kind="chip" label="root" sub="may do everything" tone={s === 1 ? 'hostile' : s === 4 ? 'ok' : evil ? 'hostile' : 'plain'} />
            <Flow path={[[84, 86], [157, 86]]} show={s === 2} label="restart nginx" seconds={1.5} />
            <Flow path={[[268, 86], [325, 86]]} show={s === 4} label="restart nginx" tone="ok" seconds={1.5} />
            <Flow path={[[84, 86], [212, 86], [268, 86], [325, 86]]} show={evil} label="anything" tone="hostile" seconds={2.4} />
            <Show when={s >= 3}><T x={176} y={176} size={12.5} weight={600} anchor="start">Group sudo</T>{['t.zielinski', 'trainee'].map((n, i) => <Chip key={n} x={176} y={184 + i * 30} w={128} h={26} mono size={12} tone={n === 'trainee' && s === 3 ? 'ok' : 'plain'}>{n}</Chip>)}</Show>
            <Show when={evil}><Chip x={176} y={244} w={128} h={26} mono size={12} tone="hostile">sysupdate</Chip></Show>
            <Show when={s === 3}><Tick at={[322, 227]} good /></Show>
            <Show when={s === 4}><Chip x={14} y={250} w={452} h={26} mono size={12} align="start" tone="signal">09:12 trainee COMMAND=systemctl restart nginx</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
