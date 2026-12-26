'use client';

import { Chip, Device, Flow, Show, T, Wire, type Point } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A question', text: 'The laptop wants to send a packet to the router at 10.20.10.1. It knows the IP address, but on a local network it needs the MAC address.' },
  { title: 'Shout to everyone', text: 'It sends an ARP request to the whole network: “Who has 10.20.10.1? Tell 10.20.10.14.” The switch copies it to every port.' },
  { title: 'One answers', text: 'Only the router answers: “10.20.10.1 is at …0a:01.” The laptop writes this into a small table and uses it from now on.' },
  { title: 'The switch learns too', text: 'The switch has noticed which MAC address sits on which port. From now on it sends the traffic only where it belongs.' },
  { title: 'Nobody checks', text: 'ARP has no proof of any kind. Another device can answer as well: “10.20.10.1 is at …66:66.” The laptop believes the latest answer.' },
  { title: 'In the middle', text: 'Now the traffic for the router goes to the attacker, who passes it on so that nothing seems wrong. In a capture you see it: one IP address, two MAC addresses.' },
];
const L: Point = [64, 92], SW: Point = [240, 92], R: Point = [416, 92], X: Point = [240, 218];

export default function ArpSwitch() {
  return (
    <ScenePlayer title="Who has this address?" steps={steps} height={290}>
      {(s) => {
        const evil = s >= 4;
        return (
          <>
            <Wire points={[L, SW]} on={s >= 1} tone={s === 5 ? 'hostile' : 'signal'} /><Wire points={[SW, R]} on={s >= 1 && s < 4} /><Wire points={[SW, X]} on={s === 1 || s === 5} tone={s === 5 ? 'hostile' : 'signal'} />
            <Device at={L} kind="laptop" label="Laptop" sub="10.20.10.14" tone="friendly" /><Device at={SW} kind="switch" label={s < 5 && s !== 1 ? undefined : undefined} labelAbove tone={s === 3 ? 'signal' : 'plain'} /><T x={240} y={56} weight={500}>Switch</T>
            <Device at={R} kind="router" label="Router" sub="10.20.10.1" tone={s === 2 ? 'signal' : 'plain'} />
            <Device at={X} kind={evil ? 'person' : 'printer'} label={evil ? 'Attacker' : 'Printer'} tone={evil ? 'hostile' : 'plain'} />
            <Show when={s === 0}><Chip x={14} y={18} w={150} tone="signal">MAC of 10.20.10.1?</Chip></Show>
            <Flow path={[L, SW]} show={s === 1} label="who has .1?" seconds={0.9} stay={false} /><Flow path={[SW, R]} show={s === 1} label="who has .1?" delay={0.9} stay={false} /><Flow path={[SW, X]} show={s === 1} label="who has .1?" delay={0.9} stay={false} />
            <Flow path={[R, SW, L]} show={s === 2} label=".1 is 0a:01" tone="ok" seconds={1.7} stay={false} />
            <Show when={s === 3}><Chip x={176} y={128} w={128} mono size={12} tone="signal">port 1: 0a:0e</Chip><Chip x={176} y={158} w={128} mono size={12} tone="signal">port 8: 0a:01</Chip></Show>
            <Flow path={[X, SW, L]} show={s === 4} label=".1 is 66:66" tone="hostile" seconds={1.7} stay={false} />
            <Flow path={[L, SW, X]} show={s === 5} label="mail" tone="hostile" seconds={1.6} stay={false} /><Flow path={[X, SW, R]} show={s === 5} label="mail" tone="hostile" delay={1.7} seconds={1.4} stay={false} />
            <Show when={s >= 2}><T x={18} y={196} size={12} anchor="start" weight={600}>Laptop’s ARP table</T><Chip x={14} y={204} w={150} mono size={12} tone={evil ? 'hostile' : 'ok'}>.1 = {evil ? '66:66' : '0a:01'}</Chip></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
