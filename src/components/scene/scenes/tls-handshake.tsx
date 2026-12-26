'use client';

import { Chip, Device, Flow, Show, T, Tick } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Name and connection', text: 'The browser has looked up the name with DNS and opened a TCP connection to port 443. So far, everything is readable by anyone in between.' },
  { title: 'Client Hello', text: 'The browser says: “I want portal.lanternfish.example, here are the ciphers I know, and here is my half of a key.” The site name is still visible here.' },
  { title: 'Server Hello', text: 'The server sends its own half. Each side combines the two halves into the same secret key. Someone who listens sees both halves and still cannot build the key.' },
  { title: 'The certificate', text: 'Already encrypted, the server shows its certificate: “I am portal.lanternfish.example, signed by an authority you trust.”' },
  { title: 'The browser checks', text: 'Is the name right? Is the date valid? Is the signature from a trusted authority? If any answer is no, you see the big warning page.' },
  { title: 'Private from here on', text: 'Now the browser sends GET /invoices, encrypted. A listener sees that you talk to this site, when, and how much. Not what you read or type.' },
  { title: 'What the padlock does not say', text: 'It says that the line is private and the name is real. It does not say that the site is honest. Phishing sites have padlocks too.' },
];

export default function TlsHandshake() {
  return (
    <ScenePlayer title="Opening a private line with TLS" steps={steps} height={290}>
      {(s) => {
        const locked = s >= 3;
        return (
          <>
            <rect x={92} y={76} width={296} height={36} rx={6} fill={locked ? 'var(--ok-soft)' : 'transparent'} stroke={locked ? 'var(--ok)' : 'var(--line-strong)'} strokeDasharray={locked ? undefined : '4 4'} />
            <Device at={[60, 94]} kind="laptop" label="Browser" tone={s === 4 ? 'signal' : 'friendly'} /><Device at={[420, 94]} kind="server" label="Portal" />
            <Device at={[240, 226]} kind="person" label="Listener" tone="hostile" size={0.85} /><path d="M240 202V116" stroke="var(--hostile)" strokeDasharray="3 4" />
            <Flow path={[[94, 94], [360, 94]]} show={s === 0} label="SYN" seconds={1.2} stay={false} />
            <Flow path={[[94, 94], [300, 94]]} show={s === 1} label="Hello + half A" seconds={1.7} /><Flow path={[[386, 94], [160, 94]]} show={s === 2} label="Hello + half B" tone="friendly" seconds={1.7} />
            <Flow path={[[386, 94], [150, 94]]} show={s === 3} label="certificate" tone="ok" seconds={1.7} />
            <Flow path={[[94, 94], [330, 94]]} show={s === 5} label="GET /invoices" tone="ok" seconds={1.7} />
            <Show when={s >= 2}><Chip x={26} y={28} w={68} size={12} tone="ok">key K</Chip><Chip x={386} y={28} w={68} size={12} tone="ok">key K</Chip></Show>
            <Show when={s === 4}>{['name matches', 'date is valid', 'trusted signer'].map((t, i) => <g key={t}><Tick at={[26, 164 + i * 28]} good /><T x={42} y={169 + i * 28} anchor="start">{t}</T></g>)}</Show>
            <Chip x={288} y={200} w={180} h={30} mono size={12} tone="hostile">{s === 0 ? 'to 203.0.113.10' : s === 1 ? 'portal.lantern…' : s === 2 ? 'two useless halves' : s === 5 || s === 6 ? '8f 1c e0 47 b2 …' : '? ? ?'}</Chip><T x={378} y={250} size={12}>what a listener sees</T>
            <Show when={s === 6}><Chip x={12} y={176} w={170} tone="signal">private: yes</Chip><Chip x={12} y={208} w={170} tone="signal">honest: not checked</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
