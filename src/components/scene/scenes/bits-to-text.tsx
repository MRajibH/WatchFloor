'use client';

import { Chip, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Eight switches', text: 'A bit is a switch: off is 0, on is 1. Eight of them together are one byte. This byte is 01001000.' },
  { title: 'Places have values', text: 'From right to left the places are worth 1, 2, 4, 8, 16, 32, 64, and 128. Add up the ones that are on: 64 + 8 = 72.' },
  { title: 'Hex is shorthand', text: 'Cut the byte into two halves. 0100 is 4 and 1000 is 8, so the byte is 48 in hex. Two hex digits always describe exactly one byte.' },
  { title: 'A number becomes a letter', text: 'A shared table says that 72 means the capital letter H. This table is called ASCII, and today’s bigger version is UTF-8.' },
  { title: 'A word', text: 'Three bytes, 48 69 21, spell “Hi!”. The computer never sees letters. It only ever sees numbers, and a table.' },
  { title: 'The same bytes in Base64', text: 'Base64 writes the same data with ordinary letters, so that it survives in emails and web pages. “Hi!” becomes SGkh. Nothing is hidden: anyone can turn it back.' },
];
const bits = [0, 1, 0, 0, 1, 0, 0, 0];

export default function BitsToText() {
  return (
    <ScenePlayer title="How switches become text" steps={steps} height={280}>
      {(s) => (
        <>
          {bits.map((b, i) => {
            const x = 60 + i * 46 + (s >= 2 && i > 3 ? 12 : 0) - (s >= 2 && i <= 3 ? 4 : 0);
            return (
              <g key={i}>
                <Chip x={x} y={52} w={38} h={42} mono size={20} tone={b ? 'signal' : 'plain'}>{b}</Chip>
                <Show when={s === 1}><T x={x + 19} y={116} size={12.5} mono tone={b ? 'signal' : undefined}>{128 >> i}</T></Show>
              </g>
            );
          })}
          <Show when={s === 1}><T x={240} y={160} size={20} mono>64 + 8 = 72</T></Show>
          <Show when={s >= 2 && s <= 4}><Chip x={56} y={108} w={176} h={32} mono size={17} tone="friendly">4</Chip><Chip x={256} y={108} w={176} h={32} mono size={17} tone="friendly">8</Chip></Show>
          <Show when={s >= 3 && s <= 4}><T x={240} y={178} size={14}>48 in hex is 72 in the table, and 72 is</T></Show>
          <Show when={s >= 3 && s <= 4}>
            {(s >= 4 ? ['48', '69', '21'] : ['48']).map((h, i) => <g key={h}><Chip x={(s >= 4 ? 128 : 206) + i * 78} y={194} w={68} h={30} mono size={15} tone="friendly">{h}</Chip><T x={(s >= 4 ? 162 : 240) + i * 78} y={258} size={26} weight={600}>{'Hi!'[i]}</T></g>)}
          </Show>
          <Show when={s === 5}><Chip x={90} y={128} w={130} h={40} mono size={17} tone="friendly">48 69 21</Chip><path d="M232 148h34m-8-6 8 6-8 6" stroke="var(--text-2)" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" /><Chip x={280} y={128} w={110} h={40} mono size={19} tone="signal">SGkh</Chip><T x={240} y={212} size={14}>Same data, different spelling</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
