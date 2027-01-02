'use client';

import { Chip, Show, T, Tick, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A page of notes', text: 'Somewhere in these lines are addresses. You know at once what one looks like. Now you must say it so exactly that a program can find it.' },
  { title: 'One digit', text: '\\d stands for one digit. Alone, it finds every digit in the text, and that is far too much.' },
  { title: 'One to three of them', text: '\\d{1,3} stands for one, two, or three digits in a row. That is one quarter of an address.' },
  { title: 'The dot is special', text: 'A dot means “any sign at all”. If you mean a real dot, put a backslash in front: \\.' },
  { title: 'Repeat the rest', text: '(?:\\.\\d{1,3}){3} says: a dot and one to three digits, and all of that three times. The whole address fits now.' },
  { title: 'What should it refuse?', text: '999.1.1.1 has the right shape and is no address. A pattern knows shapes, and not meaning. So check the numbers afterwards, in normal Python.' },
];
const patterns = ['', '\\d', '\\d{1,3}', '\\d{1,3}\\.', '\\d{1,3}(?:\\.\\d{1,3}){3}', '\\d{1,3}(?:\\.\\d{1,3}){3}'];
/** Each line of the notes, cut into pieces. A piece with a number lights up from that step to the next one. */
const lines: string[] = ['talks to 192.0.2.91 every 15 min', '212 guesses from 198.51.100.77', 'not 999.1.1.1, a typing mistake'];
const finders = [null, /\d/g, /\d{1,3}/g, /\d{1,3}\./g, /\d{1,3}(?:\.\d{1,3}){3}/g, /\d{1,3}(?:\.\d{1,3}){3}/g];
const W = 11.4;

export default function RegexMatch() {
  return (
    <ScenePlayer title="Building a pattern, piece by piece" steps={steps} height={270}>
      {(s) => {
        const find = finders[s];
        const hits = lines.map((l) => (find ? [...l.matchAll(find)] : []));
        return (
          <>
            <Chip x={14} y={12} w={452} h={38} mono size={16} align="start" tone="signal">{s ? patterns[s]! : 'which pattern?'}</Chip>
            {lines.map((l, i) => (
              <g key={l}>
                {hits[i]!.map((m) => { const bad = s === 5 && i === 2; const t: Tone = bad ? 'hostile' : s >= 4 ? 'ok' : 'signal'; return <rect key={m.index} x={22 + m.index * W - 1.5} y={78 + i * 48} width={m[0].length * W + 1} height={28} rx={3} fill={`var(--${t === 'hostile' ? 'hostile' : t}-soft)`} stroke={`var(--${t})`} strokeWidth="1.6" />; })}
                <text x={22} y={98 + i * 48} fontSize={19} fontFamily="var(--font-plex-mono)" fill="var(--text)" textLength={l.length * W} xmlSpace="preserve">{l}</text>
              </g>
            ))}
            <Show when={s === 5}><Tick at={[454, 188]} good={false} /><Tick at={[454, 92]} good /><Tick at={[454, 140]} good /></Show>
            <T x={14} y={254} size={13} anchor="start">{s === 0 ? '' : `${hits.flat().length} ${hits.flat().length === 1 ? 'hit' : 'hits'}${s === 5 ? ', 2 of them are addresses' : ''}`}</T>
            <Show when={s === 5}><T x={466} y={254} size={12.5} mono anchor="end">all(int(p) {'<='} 255 …)</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
