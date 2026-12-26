'use client';

import { Chip, Move, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'The message', text: 'The browser has something to say: GET /invoices. This is the application layer. It knows nothing about cables or addresses.' },
  { title: 'TCP adds ports', text: 'The transport layer puts the message in an envelope with port numbers, so it reaches the right program, and a sequence number, so nothing gets lost.' },
  { title: 'IP adds addresses', text: 'The internet layer puts that into a second envelope with the IP addresses of the two computers. Routers read this one.' },
  { title: 'Ethernet adds the next stop', text: 'The link layer adds the hardware address of the next device only, here the office router. Then the whole thing goes out as electric or radio signals.' },
  { title: 'Opened from the outside in', text: 'The other side opens the envelopes in the opposite order. Each layer reads its own label, removes it, and hands the rest up.' },
  { title: 'What each device may see', text: 'A switch reads the outer envelope, a router the IP one, a firewall often the ports as well. With HTTPS, nobody in between can read the message itself.' },
];
const layers = [
  { name: 'Application', tag: 'HTTP', note: 'GET /invoices', y: 24 }, { name: 'Transport', tag: 'TCP', note: 'port 51022 to 443', y: 88 },
  { name: 'Internet', tag: 'IP', note: '10.20.10.14 to 192.0.2.200', y: 152 }, { name: 'Link', tag: 'ETH', note: 'to the office router', y: 216 },
];

export default function Encapsulation() {
  return (
    <ScenePlayer title="Envelopes inside envelopes" steps={steps} height={285}>
      {(s) => {
        const depth = s <= 3 ? s : s === 4 ? 0 : 3;
        return (
          <>
            {layers.map((l, i) => <g key={l.name}><T x={14} y={l.y + 24} anchor="start" size={13} weight={500} tone={i === depth && s < 5 ? 'signal' : undefined}>{l.name}</T>{i < 3 && <path d={`M14 ${l.y + 58}H466`} stroke="var(--line)" />}</g>)}
            <Show when={s !== 5}>
              <Move y={layers[depth]!.y}>
                <Move opacity={depth >= 3 ? 1 : 0}><Chip x={112} y={6} w={44} h={30} mono size={12} tone="hostile">ETH</Chip></Move>
                <Move opacity={depth >= 2 ? 1 : 0}><Chip x={158} y={6} w={40} h={30} mono size={12} tone="friendly">IP</Chip></Move>
                <Move opacity={depth >= 1 ? 1 : 0}><Chip x={200} y={6} w={44} h={30} mono size={12} tone="ok">TCP</Chip></Move>
                <Chip x={246} y={6} w={122} h={30} mono size={12} tone="signal">GET /invoices</Chip>
              </Move>
              <T x={240} y={layers[depth]!.y + 51} size={12} mono>{layers[depth]!.note}</T>
            </Show>
            <Show when={s === 5}>
              {[['HTTPS hides this', 'signal', 246, 122, 0], ['firewall', 'ok', 200, 168, 1], ['router', 'friendly', 158, 210, 2], ['switch', 'hostile', 112, 256, 3]].map(([n, t, x, w, i]) => <Chip key={n as string} x={x as number} y={30 + (i as number) * 64} w={w as number} h={30} tone={t as 'ok'}>{n as string}</Chip>)}
            </Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
