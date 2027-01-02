'use client';

import { Chip, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A claim', text: 'The server says: I am portal.lanternfish.example, and this is my public key. Anybody can say that. Your browser asks: who confirms it?' },
  { title: 'Somebody has signed it', text: 'The certificate carries the signature of an issuing authority. It has checked that whoever asked really controls this name.' },
  { title: 'And who confirms the authority?', text: 'Its certificate was signed by a root. The root is already in your device. It came with the system or the browser, and that is where the questions end.' },
  { title: 'Four questions in a few milliseconds', text: 'Does the name fit? Is today between the two dates? Does every signature fit? Does the chain end at a root that I know? Only if all four are right does the page appear.' },
  { title: 'Self-made', text: 'Here somebody has signed for themselves. The name is right, but the chain leads nowhere. Your browser warns, and it is right: it cannot tell a careless colleague from a stranger in the middle.' },
  { title: 'Real, and still wrong', text: 'And here every tick is green. The chain proves that you have reached lanternfish-login.example, and that is true. It does not say that this is the company you were looking for.' },
];

export default function ChainOfTrust() {
  const box = (y: number, title: string, sub: string, tone: 'plain' | 'signal' | 'ok' | 'hostile' | 'off') => <><Zone x={24} y={y} w={232} h={58} tone={tone} title={title} /><T x={34} y={y + 42} size={12} mono anchor="start">{sub}</T></>;
  return (
    <ScenePlayer title="Who says so?" steps={steps} height={290}>
      {(s) => {
        const self = s === 4;
        const fake = s === 5;
        const checks: [string, boolean][] = [[fake ? 'Name fits the address' : 'Name fits', true], ['Dates are right', true], ['Signatures fit', true], ['Ends at a known root', !self]];
        return (
          <>
            <Show when={!self}><Wire points={[[140, 212], [140, 170]]} on={s >= 1 && !self} tone="ok" base={false} /></Show>
            <Show when={!self}><Wire points={[[140, 112], [140, 76]]} on={s >= 2 && !self} tone="ok" base={false} /></Show>
            <Show when={s < 2}><g opacity={0.6}><Zone x={24} y={18} w={232} h={58} dashed /><T x={140} y={52} size={13}>and who confirms that?</T></g></Show>
            <Show when={s === 0}><g opacity={0.6}><Zone x={24} y={112} w={232} h={58} dashed /><T x={140} y={146} size={13}>who confirms it?</T></g></Show>
            <Show when={s >= 2} from={-6}><g opacity={self ? 0.4 : 1}>{box(18, 'Root, in your device', 'Harbour Trust Root A', s >= 2 && !self ? 'ok' : 'off')}</g></Show>
            <Show when={s >= 1} from={-6}><g opacity={self ? 0.4 : 1}>{box(112, 'Issuing authority', 'Harbour Trust TLS CA E5', s >= 1 && !self ? 'ok' : 'off')}</g></Show>
            {box(212, fake ? 'Certificate' : self ? 'Certificate, self-signed' : 'Certificate of the server', fake ? 'lanternfish-login.example' : 'portal.lanternfish.example', self || fake ? 'hostile' : s === 0 ? 'signal' : 'ok')}
            <Show when={s === 0}><T x={370} y={122} size={40} weight={500} tone="signal">?</T><T x={370} y={160} size={13}>Says who?</T></Show>
            <Show when={s === 1}><Chip x={280} y={176} w={184} h={30} size={12.5} tone="ok">signed by the authority</Chip></Show>
            <Show when={s === 2}><Chip x={280} y={176} w={184} h={30} size={12.5}>signed by the authority</Chip><Chip x={280} y={80} w={184} h={30} size={12.5} tone="ok">signed by the root</Chip><T x={372} y={44} size={12.5}>already there</T></Show>
            <Show when={s >= 3}>
              {checks.map(([t, good], i) => <g key={i}><Tick at={[292, 76 + i * 38]} good={good} /><T x={312} y={81 + i * 38} size={13} anchor="start">{t}</T></g>)}
              <Chip x={280} y={222} w={184} h={38} size={13} tone={self || fake ? 'hostile' : 'ok'}>{self ? 'Warning page' : fake ? 'Opens. Read the name!' : 'The page opens'}</Chip>
            </Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
