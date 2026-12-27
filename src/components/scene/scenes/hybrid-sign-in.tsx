'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Two directories', text: 'Active Directory lives in the server room. Entra ID lives in the cloud and opens mail, files, and meetings. They are different systems with different languages.' },
  { title: 'Kept in step', text: 'A small program copies people and groups to the cloud every few minutes, together with a hash of the password hash. So Noor has one password for both.' },
  { title: 'Signing in to the cloud', text: 'Entra ID checks the password and a second factor. Then Conditional Access asks more: from where, with which device, to which application?' },
  { title: 'A token for the day', text: 'If all is well, the browser gets tokens. It shows them with every request, so that Noor does not have to sign in fifty times.' },
  { title: 'The stolen token', text: 'A program on the laptop copies the token from the browser. Shown from another computer, it still works. No password is asked, and no phone rings.' },
  { title: 'What helps', text: 'End all sessions, and the token is worthless. Better still, let Conditional Access accept only the company’s own devices. Then the copy fails at the first try.' },
];

export default function HybridSignIn() {
  return (
    <ScenePlayer title="From the server room to the cloud" steps={steps} height={300}>
      {(s) => {
        const stolen = s >= 4;
        return (
          <>
            <Zone x={8} y={12} w={138} h={122} title="Server room" tone={s === 0 ? 'friendly' : 'plain'} /><Device at={[77, 74]} kind="server" label="Active Directory" size={0.9} tone="friendly" />
            <Zone x={238} y={12} w={234} h={122} title="Cloud" tone={s === 0 ? 'signal' : 'plain'} /><Device at={[288, 74]} kind="cloud" label="Entra ID" size={0.9} tone={s === 2 || s === 5 ? 'signal' : 'plain'} /><Device at={[420, 74]} kind="mail" label="Mail, files" size={0.9} tone={s === 3 ? 'ok' : s === 4 ? 'hostile' : 'plain'} />
            <Wire points={[[104, 74], [262, 74]]} on={s === 1} tone="friendly" dashed /><Flow path={[[104, 74], [192, 74]]} show={s === 1} label="people, hashes" tone="friendly" />
            <Device at={[60, 214]} kind="laptop" label="Noor’s laptop" tone={stolen ? 'hostile' : 'friendly'} />
            <Wire points={[[88, 214], [288, 214], [288, 122]]} on={s === 2} base={s === 2} /><Flow path={[[88, 214], [190, 214]]} show={s === 2} label="password + phone" />
            <Show when={s === 2}><Zone x={330} y={150} w={142} h={112} title="Conditional Access" tone="signal" />{['known device', 'usual country', 'low risk'].map((t, i) => <g key={t}><Tick at={[346, 190 + i * 26]} good /><T x={362} y={194 + i * 26} size={12.5} anchor="start">{t}</T></g>)}</Show>
            <Wire points={[[88, 214], [420, 214], [420, 122]]} on={s === 3} tone="ok" base={s === 3} /><Flow path={[[88, 214], [250, 214]]} show={s === 3} label="token" tone="ok" />
            <Show when={s >= 3}><Chip x={20} y={268} w={80} h={25} mono size={12} tone={stolen ? 'hostile' : 'ok'}>token</Chip></Show>
            <Show when={stolen}><Device at={[240, 214]} kind="person" label="Attacker" tone="hostile" /></Show>
            <Flow path={[[100, 280], [160, 280], [160, 222], [188, 222]]} show={s === 4} label="copy" tone="hostile" seconds={1.6} />
            <Wire points={[[266, 214], [420, 214], [420, 122]]} on={s === 4} tone="hostile" base={stolen} /><Flow path={[[268, 214], [420, 214], [420, 150]]} show={s === 4} label="token" tone="hostile" delay={1.6} seconds={1.4} />
            <Flow path={[[268, 214], [330, 214]]} show={s === 5} label="token" tone="hostile" /><Show when={s === 5} delay={0.8}><Tick at={[420, 140]} good={false} /><Chip x={320} y={240} w={150} h={26} size={12.5} tone="ok">sessions ended</Chip><Chip x={320} y={269} w={150} h={26} size={12.5} tone="ok">own devices only</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
