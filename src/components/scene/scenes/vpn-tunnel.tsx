'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Coffee and Wi-Fi', text: 'Lucas, who coordinates the drivers, works from a café. The Wi-Fi is shared with strangers, and the café owner controls the router.' },
  { title: 'What strangers can see', text: 'Most websites use HTTPS, so the content is safe. But which sites Lucas uses is visible, and anything old and unencrypted can be read or changed.' },
  { title: 'Build the tunnel', text: 'Lucas starts the company VPN. The laptop and the VPN gateway prove who they are and agree on a key, much as with TLS.' },
  { title: 'Inside the tunnel', text: 'Every packet is now wrapped and encrypted. The café sees one stream to one address, and nothing else.' },
  { title: 'As if in the office', text: 'The laptop gets an office address, 10.20.99.8, and can reach the file server. That is useful, and it is also the danger.' },
  { title: 'If the password is stolen', text: 'Whoever can start the VPN is inside. That is why it needs MFA, updates, and access only to what this person needs.' },
];

export default function VpnTunnel() {
  return (
    <ScenePlayer title="A private tunnel through a public place" steps={steps} height={280}>
      {(s) => (
        <>
          <Wire points={[[72, 96], [312, 96]]} on={s === 1} tone="hostile" />
          <Show when={s >= 2}><rect x={74} y={78} width={236} height={36} rx={18} fill={s === 5 ? 'var(--hostile-soft)' : 'var(--ok-soft)'} stroke={s === 5 ? 'var(--hostile)' : 'var(--ok)'} strokeWidth="2" /></Show>
          <Wire points={[[362, 96], [404, 96]]} on={s >= 4} base={s >= 2} tone={s === 5 ? 'hostile' : 'ok'} />
          <Device at={[48, 96]} kind={s === 5 ? 'person' : 'laptop'} label={s === 5 ? 'Attacker' : 'Lucas'} sub={s === 4 ? '10.20.99.8' : undefined} tone={s === 5 ? 'hostile' : 'friendly'} />
          <Device at={[336, 96]} kind="firewall" label="VPN gateway" tone={s === 2 ? 'signal' : 'plain'} /><Device at={[430, 96]} kind="server" label="Files" tone={s === 4 ? 'ok' : s === 5 ? 'hostile' : 'plain'} />
          <Device at={[192, 214]} kind="person" label="Same Wi-Fi" tone={s >= 1 && s < 5 ? 'hostile' : 'plain'} />
          <Flow path={[[76, 96], [300, 96]]} show={s === 1} label="site names" tone="hostile" seconds={1.5} stay={false} /><Flow path={[[76, 96], [306, 96]]} show={s === 2} label="who are you?" seconds={1.6} stay={false} />
          {[0, 1, 2].map((i) => <Flow key={i} path={[[80, 96], [304, 96]]} show={s === 3} tone="ok" delay={i * 0.5} seconds={1.3} stay={false} />)}
          <Flow path={[[80, 96], [310, 96], [402, 96]]} show={s === 4} label="open file" tone="ok" seconds={2} stay={false} /><Flow path={[[80, 96], [310, 96], [402, 96]]} show={s === 5} label="stolen key" tone="hostile" seconds={2} stay={false} />
          <Show when={s === 1}><Chip x={246} y={200} w={196} size={12} mono tone="hostile">portal.lanternfish…</Chip></Show><Show when={s === 3}><Chip x={246} y={200} w={196} size={12} mono>only 203.0.113.7</Chip></Show>
          <Show when={s === 5}><Chip x={272} y={196} w={80} tone="ok">MFA</Chip><Chip x={360} y={196} w={100} tone="ok">updates</Chip><Chip x={272} y={230} w={188} tone="ok">only what is needed</Chip></Show>
          <Show when={s === 0}><T x={192} y={76} size={13}>open Wi-Fi</T></Show><Show when={s === 3}><Tick at={[192, 156]} good={false} /></Show>
        </>
      )}
    </ScenePlayer>
  );
}
