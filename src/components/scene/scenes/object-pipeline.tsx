'use client';

import { Chip, Move, Show, T, Tick, Wire, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Things, not lines', text: 'Get-Process does not print text. It gives you objects. Each one is a small card with named facts about one process.' },
  { title: 'More than you see', text: 'The screen shows a few columns. The card holds many more, for example Path. Get-Member lists them all.' },
  { title: 'Where-Object: which cards?', text: 'It looks at each card and lets only those through that pass the test. Here: does Path begin with C:\\Users?' },
  { title: 'Sort and select: which facts?', text: 'Sort-Object puts the cards in order, and Select-Object keeps only the facts you want. No cutting, no counting of columns, as you needed with text in Linux.' },
  { title: 'Then act', text: 'The card still knows which process it belongs to. So you can send it straight on to Stop-Process, or into a file with Export-Csv.' },
  { title: 'Format comes last', text: 'Format-Table turns cards into text for your eyes. After that, they are not cards any more, and no other command can use them. So it always stands at the end.' },
];
const cards = [['explorer', '4720', 'C:\\Windows\\…', '41.2'], ['msedge', '6204', 'C:\\Program…', '96.4'], ['audiohelper', '7312', 'C:\\Users\\…', '7.6'], ['OUTLOOK', '5832', 'C:\\Program…', '58.1']] as const;
const line = ['Get-Process', 'Get-Process | Get-Member', 'Get-Process | Where-Object Path -like …', '… | Sort-Object CPU | Select-Object Name, Id', '… | Stop-Process', '… | Format-Table Name, Id'];

export default function ObjectPipeline() {
  return (
    <ScenePlayer title="PowerShell sends objects, not text" steps={steps} height={290}>
      {(s) => (
        <>
          <Chip x={12} y={12} w={456} h={30} mono size={12.5} align="start" tone="signal">{`PS> ${line[s]!}`}</Chip>
          <Wire points={[[12, 226], [468, 226]]} />
          {cards.map(([name, id, path, cpu], i) => {
            const odd = i === 2;
            const gone = s >= 2 && !odd;
            const tone: Tone = odd && s >= 2 ? 'hostile' : 'friendly';
            return (
              <Move key={name} x={odd && s >= 2 ? 180 : 12 + i * 116} y={gone ? 240 : 62} opacity={gone ? 0 : 1}>
                <rect width={108} height={s === 0 ? 72 : 150} rx={4} fill="var(--ink-0)" stroke={odd && s >= 2 ? 'var(--hostile)' : 'var(--friendly)'} strokeWidth="1.6" />
                <T x={54} y={20} size={12.5} weight={600} mono tone={tone}>{name}</T>
                <T x={8} y={42} size={12} mono anchor="start">{`Id ${id}`}</T><Show when={s < 3}><T x={8} y={60} size={12} mono anchor="start">{`CPU ${cpu}`}</T></Show>
                <Show when={s >= 1 && s < 3}><T x={8} y={82} size={12} mono anchor="start">Path</T><T x={8} y={98} size={12} mono anchor="start" {...(odd ? { tone: 'hostile' as const } : {})}>{path}</T><T x={8} y={120} size={12} mono anchor="start">StartTime</T><T x={8} y={138} size={12} mono anchor="start">Handles …</T></Show>
                <Show when={s >= 3 && odd}><T x={54} y={100} size={12}>only what</T><T x={54} y={116} size={12}>you asked for</T></Show>
              </Move>
            );
          })}
          <Show when={s === 2}><Tick at={[288, 62]} good /></Show>
          <Show when={s === 4}><Chip x={318} y={96} w={150} h={28} mono size={12} tone="hostile">Stop-Process</Chip><Chip x={318} y={136} w={150} h={28} mono size={12} tone="ok">Export-Csv</Chip><Wire points={[[288, 110], [318, 110]]} on tone="hostile" /><Wire points={[[288, 150], [318, 150]]} on tone="ok" /></Show>
          <Show when={s === 5}><Chip x={318} y={84} w={150} h={24} mono size={12} align="start">{'Name\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0Id'}</Chip><Chip x={318} y={108} w={150} h={24} mono size={12} align="start">{'----\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0\u00a0--'}</Chip><Chip x={318} y={132} w={150} h={24} mono size={12} align="start">audiohelper 7312</Chip><T x={393} y={178} size={12.5}>text for people</T></Show>
          <T x={240} y={262} size={13}>{['4 objects', '4 objects, all their facts', '1 object is left', '1 object, 2 facts', 'the same object, used', 'the end of the line'][s]}</T>
        </>
      )}
    </ScenePlayer>
  );
}
