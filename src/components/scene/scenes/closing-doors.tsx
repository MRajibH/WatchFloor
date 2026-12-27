'use client';

import { Chip, Device, Flow, Show, T, Tick, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'The server that night', text: 'Seven open points. None of them is an exotic flaw. Each is a setting that nobody had looked at.' },
  { title: 'Keys, not passwords', text: 'SSH now accepts only keys. 212 guesses or 2 million, it makes no difference. There is nothing left to guess.' },
  { title: 'A firewall in front', text: 'The website stays open for everyone. SSH answers only the office and the VPN. Strangers do not even see that it is there.' },
  { title: 'Less to attack', text: 'The old Telnet service is gone. Software that is not installed has no flaws, needs no updates, and wakes nobody at night.' },
  { title: 'Updates and locked files', text: 'Known flaws are closed, and security updates now install themselves every night. The file with the passwords can be read only by its owner.' },
  { title: 'The same night again', text: 'The attacker knocks on port 22 and gets silence. A password would not help either. And if one layer fails, the next one is still there.' },
];
/** Each point before the repair, and after it. */
const points = [['root may sign in', 'no sign-in as root'], ['passwords allowed', 'keys only'], ['no firewall', 'firewall is on'], ['SSH open to all', 'SSH: office, VPN'], ['Telnet running', 'Telnet removed'], ['updates waiting', 'updates every night'], ['secrets readable', 'secrets locked']];
const closed = [0, 2, 4, 5, 7, 7];

export default function ClosingDoors() {
  return (
    <ScenePlayer title="Hardening, one door at a time" steps={steps} height={285}>
      {(s) => {
        const order = [0, 1, 2, 3, 4, 5, 6];
        const done = closed[s]!;
        return (
          <>
            <Show when={s >= 2}><Zone x={152} y={10} w={318} h={264} title="Firewall" tone="ok" dashed /></Show>
            <Device at={[58, 96]} kind="person" label="Attacker" tone={s === 0 || s === 5 ? 'hostile' : 'off'} />
            <Device at={[220, 96]} kind="server" label="lf-web-01" tone={s === 0 ? 'hostile' : s === 5 ? 'ok' : 'plain'} />
            {order.map((i) => { const ok = i < done; const now = i < done && i >= (closed[s - 1] ?? 0) && s > 0 && s < 5; const tone: Tone = ok ? (now ? 'signal' : 'ok') : 'hostile'; return <g key={i}><Chip x={288} y={36 + i * 33} w={148} h={28} size={12.5} tone={tone}>{points[i]![ok ? 1 : 0]}</Chip><Tick at={[452, 50 + i * 33]} good={ok} /></g>; })}
            <Flow path={[[86, 96], [165, 96]]} show={s === 0} label="guess" tone="hostile" /><Flow path={[[86, 96], [113, 96]]} show={s === 5} label="guess" tone="hostile" />
            <Show when={s === 5} delay={1}><Tick at={[152, 96]} good={false} /></Show>
            <Show when={s === 0 || s === 5}><T x={76} y={206} size={26} weight={600} mono tone={s ? 'ok' : 'hostile'}>{s ? '8 of 8' : '1 of 8'}</T><T x={76} y={228} size={12.5}>checks passed</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
