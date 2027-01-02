'use client';

import { Chip, Flow, Show, T, Tick, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Give a piece of work a name', text: 'def parse(line): makes a small machine with a name. Nothing happens yet. It waits until somebody uses it.' },
  { title: 'Something goes in', text: 'Calling parse( ) hands over a value. Inside the machine it is called line, whatever it was called outside.' },
  { title: 'Something comes out', text: 'return gives the result back and ends the function. From outside you see only what goes in and what comes out.' },
  { title: 'A damaged line', text: 'This line has one part, and the machine expects four. Without care, Python stops the whole program here, with an error.' },
  { title: 'Say no politely', text: 'The machine checks first. If a line is damaged, it gives None, which means “nothing”. Whoever called it can count that, and go on.' },
  { title: 'Test it, once and for ever', text: 'assert says what must be true. Write the test when you write the function. Next month, when you change something, it tells you in a second whether all is still well.' },
];

export default function FunctionMachine() {
  return (
    <ScenePlayer title="A function is a machine with a name" steps={steps} height={288}>
      {(s) => {
        const bad = s === 3 || s === 4;
        return (
          <>
            <Zone x={170} y={40} w={140} h={150} title="parse(line)" tone={s === 0 ? 'signal' : s === 3 ? 'hostile' : 'friendly'} />
            {['split it', 'four parts?', 'give names'].map((t, i) => <Chip key={t} x={186} y={72 + i * 37} w={108} h={28} size={12.5} tone={(s === 1 && i === 0) || (s === 2 && i === 2) ? 'signal' : bad && i === 1 ? (s === 3 ? 'hostile' : 'ok') : 'plain'}>{t}</Chip>)}
            <T x={84} y={34} size={13} weight={600}>in</T><T x={396} y={34} size={13} weight={600}>out</T>
            <Show when={s >= 1 && !bad && s < 5}><Chip x={8} y={92} w={150} h={34} mono size={12}>03:45 j.tanaka …</Chip></Show>
            <Show when={bad}><Chip x={8} y={92} w={150} h={34} mono size={12} tone="hostile">2027-01-20T04:0</Chip></Show>
            <Flow path={[[100, 109], [168, 109]]} show={s === 1} stay={false} /><Flow path={[[100, 109], [168, 109]]} show={bad} tone="hostile" stay={false} />
            <Show when={s === 2}>{['"user": "j.tanaka"', '"address": "192…"', '"result": "FAIL"'].map((t, i) => <Chip key={t} x={324} y={72 + i * 37} w={148} h={28} mono size={12} tone="ok">{t}</Chip>)}</Show>
            <Show when={s === 3}><Chip x={324} y={92} w={148} h={34} mono size={12.5} tone="hostile">ValueError</Chip><T x={398} y={150} size={12.5}>everything stops</T></Show>
            <Show when={s === 4}><Chip x={324} y={92} w={148} h={34} mono size={13} tone="ok">None</Chip><T x={398} y={150} size={12.5}>skipped + 1, go on</T></Show>
            <Show when={s === 5}>{['good line', 'empty line', 'half a line'].map((t, i) => <g key={t}><Chip x={8} y={72 + i * 37} w={130} h={28} size={12.5}>{t}</Chip><Chip x={324} y={72 + i * 37} w={112} h={28} mono size={12.5} tone="ok">{i ? 'None' : '{ … }'}</Chip><Tick at={[456, 86 + i * 37]} good /></g>)}</Show>
            <Chip x={14} y={220} w={452} h={34} mono size={12.5} align="start" tone={s === 3 ? 'hostile' : s === 5 ? 'ok' : 'signal'}>{s === 0 ? 'def parse(line):' : s === 3 ? 'time, user, address, result = line.split()' : s === 4 ? 'if len(parts) != 4: return None' : s === 5 ? 'assert parse("half a line") is None' : 'event = parse("03:45 j.tanaka 192.0.2.150 FAIL")'}</Chip>
          </>
        );
      }}
    </ScenePlayer>
  );
}
