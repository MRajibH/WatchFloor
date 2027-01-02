'use client';

import { Chip, Move, Show, T, Tick } from '../parts';
import { ScenePlayer } from '../player';

const rooms = ['Street', 'Yard', 'Warehouse', 'Office', 'Server room'];
const guards = ['', 'gate, sign', 'badge', 'reception', 'badge + PIN'];
/** In which room the visitor stands at each step. */
const where = [0, 1, 2, 2, 3, 3, 3];
const steps = [
  { title: 'Somebody with a ladder', text: 'A yellow vest, a ladder, a friendly face. Between this person and the servers there are four doors. Each of them should ask a question.' },
  { title: 'The gate', text: 'It is open, because lorries come in all day. The sign says that the yard is filmed. That puts some people off. It does not put off anybody with a ladder.' },
  { title: 'Daniel holds the door', text: 'Of course. Who shuts a door in the face of somebody carrying a ladder? This is called tailgating, and politeness is the tool.' },
  { title: 'What the door cannot do', text: 'The badge reader worked. It opened for Daniel and recorded Daniel. Nobody will ever see in this log that two people went through.' },
  { title: 'The question that helps', text: '“Good morning! Whom are you visiting?” Friendly, and for everybody. A visitor gets a badge and a companion. Somebody without an answer gets the way out.' },
  { title: 'The last door', text: 'The server room wants a badge and a PIN. And it is the only room with an alarm if the door stands open for more than 30 seconds.' },
  { title: 'Four chances, not one', text: 'Each layer is modest. Together, they turned a free walk into four risks. If one fails, as it did today, the next one is already there.' },
];

export default function WayToTheServer() {
  return (
    <ScenePlayer title="Four doors to the server" steps={steps} height={284}>
      {(s) => {
        const at = where[s]!;
        const held = s >= 4;
        return (
          <>
            {rooms.map((r, i) => <g key={r}><rect x={8 + i * 93} y={34} width={92} height={150} fill={i === 4 ? 'var(--ok-soft)' : i === at && !held ? 'var(--hostile-soft)' : 'var(--ink-0)'} stroke="var(--line-strong)" /><T x={54 + i * 93} y={24} size={12.5} weight={500}>{r}</T></g>)}
            {[1, 2, 3, 4].map((i) => {
              const open = (i === 1 && s >= 1) || (i === 2 && (s === 2 || s === 3));
              const on = (s === 1 && i === 1) || ((s === 2 || s === 3) && i === 2) || (s === 4 && i === 3) || (s === 5 && i === 4) || s === 6;
              return <g key={i}><rect x={4 + i * 93} y={open ? 56 : 84} width={9} height={open ? 26 : 50} rx={2} fill={open ? 'var(--hostile)' : on ? 'var(--ok)' : 'var(--text-3)'} /><T x={8 + i * 93} y={204} size={12} weight={on ? 600 : 400}>{guards[i]}</T></g>;
            })}
            <g transform="translate(422 108)" fill="none" stroke="var(--text)" strokeWidth="1.6"><rect x="-15" y="-20" width="30" height="11" rx="1.5" /><rect x="-15" y="-6" width="30" height="11" rx="1.5" /><rect x="-15" y="8" width="30" height="11" rx="1.5" /></g>
            <Move x={54 + at * 93 - (at === 2 ? 24 : 0) + (held ? -16 : 0)} y={118}>
              <g fill="none" stroke="var(--hostile)" strokeWidth="2" strokeLinecap="round"><circle cx="0" cy="-22" r="7" fill="var(--hostile-soft)" /><path d="M0-15V12M0 12l-7 18M0 12l7 18M0-6l-9 10M0-6l11 4" /><path d="M-16 22L18-30M-10 26L24-26M-10 13l6 4M-4 4l6 4M2-5l6 4M8-14l6 4" stroke="var(--text-2)" strokeWidth="1.5" /></g>
            </Move>
            <Show when={s === 2 || s === 3}><g transform="translate(262 118)" fill="none" stroke="var(--friendly)" strokeWidth="2" strokeLinecap="round"><circle cy="-22" r="7" fill="var(--friendly-soft)" /><path d="M0-15V12M0 12l-7 18M0 12l7 18M0-6l-14-4M0-6l9 10" /></g><T x={260} y={172} size={12}>Daniel</T></Show>
            <Show when={held}><g transform="translate(350 118)" fill="none" stroke="var(--ok)" strokeWidth="2" strokeLinecap="round"><circle cy="-22" r="7" fill="var(--ok-soft)" /><path d="M0-15V12M0 12l-6 18M0 12l6 18M0-6l-10 6M0-6l9 10" /></g></Show>
            <Show when={s === 3}><Chip x={60} y={226} w={360} h={38} mono size={12.5} tone="signal">08:14:02  door 2  badge 0417  D. Reyes</Chip></Show>
            <Show when={s === 4}><Chip x={92} y={226} w={296} h={38} size={13.5} tone="ok">“Good morning! Whom are you visiting?”</Chip></Show>
            <Show when={s === 5}><Chip x={92} y={226} w={296} h={38} size={13} tone="ok">something you have + something you know</Chip></Show>
            <Show when={s === 6}>{['put off', 'keep out', 'ask', 'notice'].map((t, i) => <g key={t}><Tick at={[50 + i * 112, 246]} good /><T x={66 + i * 112} y={251} size={13} anchor="start">{t}</T></g>)}</Show>
            <Show when={s < 3}><T x={240} y={248} size={13}>{['Who would stop this person here?', 'A deterrent works on those who hesitate.', '“After you!”'][s] ?? ''}</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
