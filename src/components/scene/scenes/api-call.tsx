'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A page for programs', text: 'An API is a counter at which programs ask questions. The address of the question is a URL, as in a browser. The answer has no colours and no pictures, only data.' },
  { title: 'Show who you are', text: 'Your key goes along in a header. It is a password for a program, and whoever has it can ask in your name.' },
  { title: '200, here you are', text: 'The answer is JSON: text that looks almost like a Python dictionary. One line turns it into a real one.' },
  { title: '404, never heard of it', text: 'This is an answer too. “Unknown” does not mean “harmless”, and it does not mean that something is broken.' },
  { title: '429, not so fast', text: 'You have asked too often. The header Retry-After says how long to wait. Polite programs wait. Others get blocked.' },
  { title: 'What you give away', text: 'Every question tells the service what you are looking at. So you never send internal addresses, names, or whole files, unless somebody has decided that you may.' },
];

export default function ApiCall() {
  return (
    <ScenePlayer title="Asking a service, politely" steps={steps} height={290}>
      {(s) => {
        const status = [null, null, '200 OK', '404 Not Found', '429 Too Many Requests', null][s];
        const tone = s === 2 ? 'ok' : s === 3 ? 'signal' : 'hostile';
        return (
          <>
            <Device at={[56, 74]} kind="laptop" label="Your program" tone="friendly" /><Device at={[424, 74]} kind="cloud" label="Intel service" tone={s === 4 ? 'hostile' : s === 0 ? 'signal' : 'plain'} />
            <Wire points={[[84, 62], [396, 62]]} on={s === 1 || s === 0} /><Wire points={[[396, 88], [84, 88]]} on={s >= 2 && s <= 4} tone={tone} />
            <Flow path={[[84, 62], [240, 62]]} show={s === 0} label="GET /v1/ip/192.0.2.91" seconds={1.5} />
            <Flow path={[[84, 62], [240, 62]]} show={s === 1} label="GET + key" seconds={1.5} />
            <Flow path={[[396, 88], [240, 88]]} show={s >= 2 && s <= 4} label={status ?? ''} tone={tone} seconds={1.5} />
            <Show when={s === 1}><Chip x={60} y={148} w={360} h={34} mono size={12.5} align="start" tone="signal">Authorization: Bearer ••••••••••••</Chip><T x={240} y={208} size={12.5}>from os.environ, never from the code</T></Show>
            <Show when={s === 0}><Chip x={60} y={148} w={360} h={34} mono size={12.5} align="start">https://intel.lanternfish.example/v1/ip/…</Chip></Show>
            <Show when={s === 2}><Zone x={60} y={136} w={170} h={118} title="JSON, text" /><Zone x={250} y={136} w={170} h={118} title="dictionary" tone="ok" />{['"score": 98,', '"reports": 54'].map((t, i) => <g key={t}><T x={76} y={182 + i * 24} size={12.5} mono anchor="start">{t}</T><T x={266} y={182 + i * 24} size={12.5} mono anchor="start">{i ? 'info["reports"]' : 'info["score"]'}</T></g>)}<T x={240} y={278} size={12.5} mono>info = answer.json()</T></Show>
            <Show when={s === 3}><Chip x={100} y={150} w={280} h={34} mono size={13} tone="signal">return None</Chip><T x={240} y={212} size={12.5}>unknown is not the same as harmless</T></Show>
            <Show when={s === 4}><Chip x={100} y={150} w={280} h={34} mono size={13} tone="hostile">Retry-After: 1</Chip><Chip x={100} y={196} w={280} h={34} mono size={13} tone="ok">time.sleep(1)</Chip></Show>
            <Show when={s === 5}>{([['192.0.2.91', true], ['10.20.10.14', false], ['salaries.xlsx', false]] as const).map(([t, ok], i) => <g key={t}><Chip x={120} y={142 + i * 42} w={180} h={32} mono size={13} tone={ok ? 'ok' : 'hostile'}>{t}</Chip><Tick at={[322, 158 + i * 42]} good={ok} /><T x={342} y={163 + i * 42} size={12.5} anchor="start">{ok ? 'ask' : 'stays here'}</T></g>)}</Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
