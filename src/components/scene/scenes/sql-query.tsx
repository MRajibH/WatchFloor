'use client';

import { Chip, Device, Flow, Show, T, Tick } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A form and a database', text: 'You type a name. The website builds a question for the database and pastes your text into it, between two quotes.' },
  { title: 'As intended', text: 'You type l.moreau. The question becomes: find the user whose name is l.moreau and whose password matches. That is fine.' },
  { title: 'A quote in the text', text: 'Now someone types a single quote. The database thinks that the text ends there, and the rest makes no sense. It complains. For an attacker, that error is an invitation.' },
  { title: 'Closing the quote on purpose', text: "The attacker types admin' -- instead. The quote ends the name. The two dashes tell the database: ignore everything after this." },
  { title: 'The question has changed', text: 'What remains is: find the user admin. The part about the password is gone. The database did exactly what it was told.' },
  { title: 'The repair', text: 'With a prepared statement, the question is sent first, with empty places. The values follow separately. Whatever someone types, it stays a value. It can never become part of the question.' },
];

export default function SqlQuery() {
  return (
    <ScenePlayer title="How text becomes a command" steps={steps} height={290}>
      {(s) => {
        const typed = s === 1 ? 'l.moreau' : s === 2 ? "'" : s >= 3 ? "admin' --" : '…';
        const bad = s >= 2 && s <= 4;
        return (
          <>
            <Device at={[46, 52]} kind="person" tone={bad ? 'hostile' : 'friendly'} /><Device at={[434, 52]} kind="database" tone={s === 4 ? 'hostile' : s === 5 ? 'ok' : 'plain'} />
            <T x={110} y={36} anchor="start" size={12}>username</T><Chip x={106} y={42} w={134} h={30} mono size={14} align="start" tone={bad ? 'hostile' : s === 5 ? 'ok' : 'signal'}>{typed}</Chip>
            <Flow path={[[250, 57], [398, 57]]} show={s === 1 || s === 3} key={s} tone={s === 3 ? 'hostile' : 'signal'} />
            <Show when={s < 5}>
              <T x={16} y={116} anchor="start" size={12} weight={600}>What the database reads</T>
              <Chip x={14} y={124} w={452} h={32} mono align="start">SELECT role FROM drivers</Chip>
              <Chip x={14} y={162} w={252} h={32} mono align="start" tone={bad ? 'hostile' : s === 1 ? 'signal' : 'plain'}>{`WHERE username = '${typed}'`}</Chip>
              <g opacity={s === 3 || s === 4 ? 0.35 : 1}><Chip x={272} y={162} w={194} h={32} mono align="start">{`AND password = '…'`}</Chip></g>
              <Show when={s === 3 || s === 4}><path d="M276 178H462" stroke="var(--hostile)" strokeWidth="2.5" /><T x={369} y={216} size={13} tone="hostile">ignored as a comment</T></Show>
              <Show when={s === 2}><Chip x={106} y={216} w={268} h={32} tone="hostile">Error: text is not closed</Chip></Show>
              <Show when={s === 4}><Chip x={106} y={240} w={268} h={32} tone="hostile">Welcome, admin</Chip></Show>
              <Show when={s === 1}><Tick at={[166, 228]} good /><T x={184} y={233} anchor="start">one question, one name</T></Show>
            </Show>
            <Show when={s === 5}>
              <T x={16} y={116} anchor="start" size={12} weight={600}>1. The question, with empty places</T><Chip x={14} y={124} w={452} h={32} mono align="start" size={12} tone="ok">… WHERE username = ? AND password = ?</Chip>
              <T x={16} y={186} anchor="start" size={12} weight={600}>2. The values, kept apart</T><Chip x={14} y={194} w={222} h={32} mono align="start" tone="friendly">{`admin' --`}</Chip><Chip x={244} y={194} w={222} h={32} mono align="start" tone="friendly">anything</Chip>
              <Tick at={[86, 256]} good /><T x={104} y={261} anchor="start">no user has that strange name</T>
            </Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
