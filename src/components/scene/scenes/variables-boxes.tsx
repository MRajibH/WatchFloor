'use client';

import { Chip, Show, T, Wire, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A program is a list of lines', text: 'Python reads from top to bottom, one line after the other. It never looks ahead, and it never skips a line by itself.' },
  { title: 'A name for a value', text: 'device = "LF-WS-019" does two things. It stores the text, and it puts a label on it. From now on, the label stands for the value.' },
  { title: 'Numbers are not text', text: 'start = 42 has no quotation marks, so it is a number. "42" would be text. They look the same on the screen, and Python treats them very differently.' },
  { title: 'Right side first', text: 'In the next line, Python first works out the right side: 58 - 42. Then it puts the label minutes on the result.' },
  { title: 'A sentence with gaps', text: 'The letter f in front of the quotation mark allows gaps in curly brackets. Python fills them with the values behind the labels.' },
  { title: 'And out it comes', text: 'print( ) shows the result. Change one value at the top, run it again, and everything below is right again.' },
];
const code = ['device = "LF-WS-019"', 'start = 42', 'minutes = 58 - start', 'line = f"{device}: {minutes} min"', 'print(line)'];
const boxes: [string, string, number, Tone][] = [['device', '"LF-WS-019"', 1, 'friendly'], ['start', '42', 2, 'signal'], ['minutes', '16', 3, 'signal'], ['line', '"LF-WS-019: 16 min"', 4, 'friendly']];

export default function VariablesBoxes() {
  return (
    <ScenePlayer title="From five lines to one sentence" steps={steps} height={286}>
      {(s) => (
        <>
          <T x={14} y={24} size={13} weight={600} anchor="start">The program</T><T x={286} y={24} size={13} weight={600} anchor="start">What Python remembers</T>
          {code.map((c, i) => <Chip key={c} x={14} y={36 + i * 38} w={250} h={30} mono size={12} align="start" tone={s === i + 1 ? 'signal' : 'plain'}>{c}</Chip>)}
          {boxes.map(([name, v, at, tone], i) => (
            <Show key={name} when={s >= at}>
              <Chip x={286} y={36 + i * 38} w={62} h={30} mono size={12} tone={tone}>{name}</Chip><Wire points={[[348, 51 + i * 38], [358, 51 + i * 38]]} on={s >= at} tone={tone} /><Chip x={358} y={36 + i * 38} w={112} h={30} mono size={i === 3 ? 12 : 12.5}>{i === 3 ? '"LF-WS-019: 1…"' : v}</Chip>
            </Show>
          ))}
          <Show when={s === 2}><T x={378} y={206} size={12.5}>42 is a number,</T><T x={378} y={222} size={12.5}>“42” would be text</T></Show>
          <Show when={s === 3}><T x={378} y={206} size={14} mono weight={600} tone="signal">58 - 42 = 16</T></Show>
          <Show when={s === 5}><Chip x={14} y={240} w={456} h={32} mono size={13.5} align="start" tone="ok">LF-WS-019: 16 min</Chip></Show>
          <Show when={s < 5}><T x={14} y={262} size={12.5} anchor="start">{s === 0 ? 'nothing has run yet' : `line ${s} of 5`}</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
