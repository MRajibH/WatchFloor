'use client';

import { Device, Flow, Show, T, Wire, ink } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Client Hello', text: 'Your browser begins: these versions and ciphers I know, I want to talk to this name, and here is my half for the key. It guesses what the server will like, and that saves a whole round.' },
  { title: 'Server Hello', text: 'The server chooses a version and a cipher, and sends its own half. This is the last thing that anybody else can read.' },
  { title: 'The key is there', text: 'Both halves are on the table, and both sides calculate the same key. The listener has seen everything up to here, and still cannot do it.' },
  { title: 'Now the proof, already encrypted', text: 'The server sends its certificate and signs everything that was said so far with its private key. So nobody can have changed the greeting, and a stranger in the middle cannot sign.' },
  { title: 'Done, and off you go', text: 'Your browser checks the chain and the signature, confirms the end, and sends its first request in the same breath. One round there and back, and the page is on its way.' },
  { title: 'The same in TLS 1.2', text: 'The older version needs a second round, and it shows the certificate to everybody. With bad settings, it also allows methods that were broken long ago. In TLS 1.3, those no longer exist.' },
];

type Line = { y: number; right: boolean; text: string; from: number; locked?: boolean };
const lines: Line[] = [
  { y: 92, right: true, text: 'Client Hello + my half', from: 0 },
  { y: 124, right: false, text: 'Server Hello + my half', from: 1 },
  { y: 184, right: false, text: 'Certificate, signature, finished', from: 3, locked: true },
  { y: 216, right: true, text: 'Finished + first request', from: 4, locked: true },
];
const older: Line[] = [
  { y: 84, right: true, text: 'Client Hello', from: 5 }, { y: 112, right: false, text: 'Server Hello, certificate, my half', from: 5 },
  { y: 140, right: true, text: 'My half, finished', from: 5 }, { y: 168, right: false, text: 'Finished', from: 5 }, { y: 196, right: true, text: 'First request', from: 5, locked: true },
];
const Arrow = ({ l }: { l: Line }) => {
  const tone = l.locked ? 'ok' : 'signal';
  const tip = l.right ? 388 : 92;
  const dir = l.right ? -7 : 7;
  return (
    <g>
      <path d={`M${l.right ? 92 : 388} ${l.y}H${tip}M${tip + dir} ${l.y - 5}L${tip} ${l.y}l${dir} 5`} fill="none" stroke={ink[tone]} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <T x={240} y={l.y - 7} size={12.5} halo>{l.text}{l.locked ? ' (locked)' : ''}</T>
    </g>
  );
};

export default function Tls13Messages() {
  return (
    <ScenePlayer title="TLS 1.3, message by message" steps={steps} height={300}>
      {(s) => (
        <>
          <Wire points={[[56, 82], [56, 228]]} on={false} /><Wire points={[[424, 82], [424, 228]]} on={false} />
          <Device at={[56, 40]} kind="laptop" tone={s === 2 ? 'ok' : 'plain'} size={0.9} /><Device at={[424, 40]} kind="server" tone={s === 2 ? 'ok' : 'plain'} size={0.9} />
          <T x={240} y={36} size={14} weight={500}>{s === 5 ? 'TLS 1.2: two rounds' : 'TLS 1.3: one round'}</T>
          {lines.map((l) => <Show key={l.y} when={s >= l.from && s < 5} delay={s === l.from ? 0.9 : 0}><Arrow l={l} /></Show>)}
          {lines.map((l) => <Flow key={l.y} path={l.right ? [[92, l.y], [388, l.y]] : [[388, l.y], [92, l.y]]} show={s === l.from} tone={l.locked ? 'ok' : 'signal'} stay={false} />)}
          <Show when={s >= 2 && s < 5}><path d="M84 150H122M358 150H396" stroke={ink.ok} strokeWidth="2" strokeDasharray="6 5" /><T x={240} y={154} size={12.5} tone="ok">from here on, everything is encrypted</T></Show>
          <Show when={s === 5}>{older.map((l) => <Arrow key={l.y} l={l} />)}</Show>
          <rect x={24} y={238} width={432} height={48} rx={5} fill="var(--ink-0)" stroke="var(--line-strong)" />
          <T x={36} y={258} size={12.5} anchor="start" weight={500}>The listener reads:</T>
          <T x={36} y={276} size={12.5} anchor="start">{['name of the site, versions, one half', 'also the chosen cipher, and the other half', 'nothing more', 'only sizes and times', 'only sizes and times', 'all of that, and the whole certificate'][s]}</T>
        </>
      )}
    </ScenePlayer>
  );
}
