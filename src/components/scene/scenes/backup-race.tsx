'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'One copy', text: 'The freight data is on one server. One broken disk, one wrong click, or one attacker, and it is gone. At the moment there is nothing to go back to.' },
  { title: 'Three copies', text: 'A backup in the same building, for the fast way back, and another one somewhere else. Three copies in all, on two kinds of storage, and one of them away from here: 3-2-1.' },
  { title: 'Friday night', text: 'Ransomware is on the server. But first, the attackers look for the backups. Before they lock anything, they want your way back to be gone.' },
  { title: 'The near one is lost', text: 'The disk in the next room is always connected, and the server’s account may delete on it. So may the attacker. Then everything is encrypted.' },
  { title: 'The far one says no', text: 'This copy is locked for 30 days. Nobody can change or delete it, not even an administrator. That is called immutable, and it is the part that decides the night.' },
  { title: 'The way back', text: 'How old is the copy? That much work is lost: the RPO. How long does it take? That long the warehouse stands still: the RTO. Both should be numbers that somebody has chosen before.' },
  { title: 'And the zero at the end', text: '3-2-1, one of them locked, and zero errors at the last restore test. A backup that nobody has ever restored is a hope, and not a backup.' },
];

export default function BackupRace() {
  return (
    <ScenePlayer title="Who reaches the backup first?" steps={steps} height={292}>
      {(s) => {
        const hit = s === 3 || s === 4;
        return (
          <>
            <Zone x={8} y={12} w={292} h={178} title="Lanternfish" /><Show when={s >= 1}><Zone x={332} y={12} w={140} h={178} title="Somewhere else" dashed /></Show>
            <Show when={s >= 1}><Wire points={[[108, 96], [202, 96]]} on={s === 1} tone="ok" /><Wire points={[[256, 96], [376, 96]]} on={s === 1} tone="ok" /></Show>
            <Device at={[80, 96]} kind="server" label="Live" tone={hit ? 'hostile' : s === 2 ? 'hostile' : s >= 5 ? 'ok' : 'plain'} />
            <Show when={s >= 1}><Device at={[229, 96]} kind="disk" label="Near copy" tone={hit ? 'off' : s >= 5 ? 'plain' : s === 2 ? 'signal' : 'plain'} /></Show>
            <Show when={s >= 1}><Device at={[403, 96]} kind={s >= 4 ? 'lock' : 'cloud'} label="Far copy" tone={s >= 4 ? 'ok' : 'plain'} /></Show>
            <Flow path={[[108, 96], [200, 96]]} show={s === 1} label="copy" tone="ok" seconds={1.1} stay={false} /><Flow path={[[256, 96], [374, 96]]} show={s === 1} label="copy" tone="ok" delay={1} seconds={1.2} stay={false} />
            <Flow path={[[108, 60], [200, 60]]} show={s === 2} label="where?" tone="hostile" seconds={1.3} />
            <Flow path={[[108, 96], [200, 96]]} show={s === 3} label="delete" tone="hostile" seconds={1.2} stay={false} />
            <Show when={s === 3} delay={1}><Tick at={[229, 52]} good={false} /></Show>
            <Flow path={[[256, 60], [366, 60]]} show={s === 4} label="delete" tone="hostile" seconds={1.3} stay={false} />
            <Show when={s === 4} delay={1.1}><Tick at={[372, 60]} good={false} /><Chip x={338} y={152} w={128} h={28} size={12.5} tone="ok">locked: 30 days</Chip></Show>
            <Flow path={[[374, 158], [110, 158]]} show={s === 5} label="restore" tone="ok" seconds={2} stay={false} />
            <Show when={s === 5}>
              <path d="M30 240H450" stroke="var(--line-strong)" strokeWidth="2" />
              {[[70, 'last copy'], [250, 'attack'], [410, 'works again']].map(([x, t]) => <g key={t}><circle cx={x as number} cy={240} r="6" fill={t === 'attack' ? 'var(--hostile)' : 'var(--ok)'} /><T x={x as number} y={266} size={12.5}>{t}</T></g>)}
              <path d="M78 228H242" stroke="var(--signal)" strokeWidth="2" markerEnd="" /><T x={160} y={220} size={12.5} weight={500} tone="signal">work lost: RPO</T>
              <path d="M258 228H402" stroke="var(--friendly)" strokeWidth="2" /><T x={330} y={220} size={12.5} weight={500} tone="friendly">time lost: RTO</T>
            </Show>
            <Show when={s === 6}>{[['3', 'copies'], ['2', 'kinds'], ['1', 'elsewhere'], ['1', 'locked'], ['0', 'errors']].map(([n, t], i) => <g key={t}><rect x={14 + i * 92} y={206} width={84} height={66} rx={4} fill={i >= 3 ? 'var(--ok-soft)' : 'var(--ink-0)'} stroke={i >= 3 ? 'var(--ok)' : 'var(--line-strong)'} strokeWidth={i >= 3 ? 1.8 : 1} /><T x={56 + i * 92} y={238} size={24} mono weight={600}>{n}</T><T x={56 + i * 92} y={260} size={12.5}>{t}</T></g>)}</Show>
            <Show when={s === 2}><T x={240} y={232} size={13}>The backup is the first target, and not the last.</T></Show>
            <Show when={s === 0}><T x={240} y={232} size={13}>What would we do tomorrow morning without it?</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
