'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, ink } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Today: record', text: 'Somebody copies encrypted traffic and cannot read it. That does not matter to them. Storage is cheap, and they can wait.' },
  { title: 'One day: open', text: 'A large quantum computer could calculate the old key exchange backwards. Nobody has one today, and nobody knows the year. But whoever has recorded then reads what was sent today.' },
  { title: 'What falls, and what stays', text: 'The public-key methods fall: RSA, elliptic curves, Diffie-Hellman. Encryption with one shared key and hashing stay, with long keys. So you do not have to replace everything.' },
  { title: 'Two locks at once', text: 'For the change, both halves are used together: an old one that is well known, and a new one, ML-KEM. Whoever wants in must break both of them.' },
  { title: 'The dates', text: 'At the end of 2026, NIST moved its dates forward. Small curves such as P-256 are to be replaced now, and RSA after 2028. Companies that work for the US government must follow, and many others will.' },
  { title: 'Your order', text: 'Nobody replaces everything on one day. First you need a list of where your keys are. Then comes what is already forbidden, then what must stay secret for a long time, and then the signatures.' },
];
const year = (y: number) => 148 + (y - 2027) * 50;

export default function StoreNowOpenLater() {
  const bar = (y: number, label: string, from: number, to: number, tone: 'hostile' | 'signal' | 'ok', text: string) => (
    <><rect x={from} y={y} width={to - from} height={22} rx={2} fill={`color-mix(in srgb, ${ink[tone]} 24%, var(--ink-1))`} stroke={ink[tone]} /><T x={(from + to) / 2} y={y + 15.5} size={12}>{text}</T>{label && <T x={12} y={y + 15.5} size={12.5} anchor="start">{label}</T>}</>
  );
  return (
    <ScenePlayer title="Record now, open later" steps={steps} height={286}>
      {(s) => (
        <>
          <Show when={s < 2 || s === 3}>
            <Wire points={[[85, 76], [395, 76]]} on={s === 0 || s === 3} tone={s === 3 ? 'ok' : 'signal'} />
            <Device at={[60, 76]} kind="laptop" label="You" /><Device at={[420, 76]} kind="server" label="Partner" />
          </Show>
          <Show when={s < 2}><Wire points={[[240, 76], [240, 170]]} on={s === 0} tone="hostile" dashed /><Device at={[240, 196]} kind="disk" label="Recorded in 2027" tone="hostile" /></Show>
          <Flow path={[[104, 76], [376, 76]]} show={s === 0} label="contract" seconds={2} stay={false} />
          <Flow path={[[240, 84], [240, 176]]} show={s === 0} label="8f1ce047…" tone="hostile" delay={1} seconds={1} stay={false} />
          <Show when={s === 1}><Device at={[90, 196]} kind="chip" label="Quantum computer" sub="year unknown" tone="signal" /><Wire points={[[118, 196], [212, 196]]} on={s === 1} /><Wire points={[[268, 196], [340, 196]]} on={s === 1} tone="hostile" base={false} /><Chip x={342} y={178} w={116} h={36} size={13} tone="hostile">the contract</Chip></Show>
          <Show when={s === 2}>
            <T x={122} y={42} size={14} weight={500} tone="hostile">falls</T><T x={358} y={42} size={14} weight={500} tone="ok">stays</T>
            {['RSA', 'ECDSA, Ed25519', 'ECDH, X25519', 'Diffie-Hellman'].map((t, i) => <g key={t}><Tick at={[44, 74 + i * 40]} good={false} /><Chip x={62} y={59 + i * 40} w={150} h={30} size={13} tone="hostile">{t}</Chip></g>)}
            {['AES-256', 'SHA-256 and longer', 'ML-KEM: agree on a key', 'ML-DSA: sign'].map((t, i) => <g key={t}><Tick at={[264, 74 + i * 40]} good /><Chip x={282} y={59 + i * 40} w={182} h={30} size={13} tone="ok">{t}</Chip></g>)}
            <T x={240} y={244} size={13}>Shared keys and hashes need long values, and no new mathematics.</T>
          </Show>
          <Show when={s === 3}>
            <Chip x={100} y={138} w={134} h={34} mono size={13}>X25519</Chip><T x={246} y={160} size={18}>+</T><Chip x={258} y={138} w={134} h={34} mono size={13} tone="ok">ML-KEM-768</Chip>
            <path d="M167 176v14h158v-14M246 190v12" fill="none" stroke="var(--line-strong)" strokeWidth="1.5" /><Chip x={146} y={204} w={200} h={34} size={13} tone="ok">one key out of both</Chip>
            <T x={240} y={264} size={12.5} mono>X25519MLKEM768</T>
          </Show>
          <Flow path={[[104, 76], [376, 76]]} show={s === 3} label="two halves" tone="ok" seconds={1.6} stay={false} />
          <Show when={s === 4}>
            {[2027, 2028, 2029, 2030, 2031, 2032, 2033].map((y) => <g key={y}><path d={`M${year(y)} 46V214`} stroke="var(--line)" /><T x={year(y)} y={36} size={12} mono>{y}</T></g>)}
            {bar(62, 'P-256, Ed25519', year(2027), year(2028), 'signal', '1 year')}{bar(62, '', year(2028), 472, 'hostile', 'over')}
            {bar(112, 'RSA, P-384', year(2027), year(2029), 'ok', 'still fine')}{bar(112, '', year(2029), year(2033), 'signal', 'better not')}{bar(112, '', year(2033), 472, 'hostile', '')}
            {bar(162, 'AES, ML-KEM', year(2027), 472, 'ok', 'stays')}
            <T x={240} y={240} size={12.5}>Plan of NIST, 30 December 2026. It may change again.</T>
          </Show>
          <Show when={s === 5}>
            {['Make a list: where are our keys?', 'Remove what is forbidden today', 'Key exchange: what must stay secret for years', 'Signatures, certificates, sign-in keys', 'Ask suppliers for dates'].map((t, i) => <g key={t}><Chip x={56} y={26 + i * 46} w={34} h={34} size={14} tone="signal">{i + 1}</Chip><T x={106} y={48 + i * 46} size={13.5} anchor="start">{t}</T></g>)}
          </Show>
        </>
      )}
    </ScenePlayer>
  );
}
