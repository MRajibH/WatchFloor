'use client';

import { Chip, Device, Flow, Show, T, Tick, Zone, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Signing in gives you a badge', text: 'Windows checks the password once. Then it makes an access token: a badge with your number and the numbers of all your groups. Every program you start carries a copy.' },
  { title: 'Every folder has a list', text: 'The access control list, or ACL, says who may do what. Each line names one account or group.' },
  { title: 'Badge against list', text: 'Windows compares the two. “Deny” lines come first, then “allow”. If nothing on the badge is on the list, the answer is no.' },
  { title: 'Two gates over the network', text: 'From another computer, you pass the share first and then the folder. The stricter of the two wins.' },
  { title: 'One line too many', text: 'Somebody once added Everyone to the payroll folder. Now every badge fits, also those of 138 people who have nothing to do with salaries.' },
  { title: 'A stolen badge is a real badge', text: 'A program on Noor’s laptop carries Noor’s token. The server cannot see a difference. So the question “what may this account do?” is the size of the damage.' },
];
const badge = ['n.haddad', 'Domain Users', 'HR-Staff', 'HR-Payroll'];

export default function AccessToken() {
  return (
    <ScenePlayer title="Badge and list: how Windows decides" steps={steps} height={290}>
      {(s) => {
        const evil = s === 5;
        const list: [string, string, Tone][] = [['SYSTEM', 'full', 'plain'], ['Administrators', 'full', 'plain'], ...(s >= 4 ? [['Everyone', 'change', 'hostile'] as [string, string, Tone]] : [['HR-Payroll', 'change', s === 2 || s === 3 ? 'ok' : 'plain'] as [string, string, Tone]])];
        return (
          <>
            <Device at={[52, 60]} kind={evil ? 'chip' : 'person'} label={evil ? 'audiohelper' : s === 4 ? 'anyone' : 'Noor'} tone={evil ? 'hostile' : 'friendly'} />
            <Zone x={12} y={122} w={136} h={158} title="Access token" tone={evil ? 'hostile' : s === 0 ? 'signal' : 'plain'} />
            {(s === 4 ? ['d.reyes', 'Domain Users', 'Everyone'] : badge).map((g, i) => <Chip key={g} x={22} y={148 + i * 32} w={116} h={27} mono size={12} tone={(s === 2 || s === 3) && g === 'HR-Payroll' ? 'ok' : s === 4 && g === 'Everyone' ? 'hostile' : 'plain'}>{g}</Chip>)}
            <Show when={s >= 3}><Zone x={186} y={26} w={70} h={92} tone={s === 3 ? 'signal' : 'plain'} /><T x={221} y={62} size={12.5} weight={600}>Share</T><T x={221} y={80} size={12}>Domain</T><T x={221} y={95} size={12}>Users</T></Show>
            <Device at={[392, 60]} kind="file" label="Payroll" tone={s >= 4 ? 'hostile' : s === 2 || s === 3 ? 'ok' : 'plain'} />
            <Show when={s >= 1}><Zone x={290} y={122} w={180} h={158} title="List of the folder (ACL)" tone={s === 1 ? 'signal' : s >= 4 ? 'hostile' : 'plain'} />{list.map(([who, what, tone], i) => <g key={who}><Chip x={300} y={148 + i * 32} w={106} h={27} mono size={12} tone={tone}>{who}</Chip><T x={412} y={166 + i * 32} size={12} anchor="start">{what}</T></g>)}</Show>
            <Flow path={[[80, 60], [322, 60]]} show={s === 2} label="open file" />
            <Flow path={[[80, 60], [222, 60], [322, 60]]} show={s === 3} label="open file" seconds={2} />
            <Flow path={[[80, 60], [222, 60], [322, 60]]} show={s >= 4} label="open file" tone="hostile" seconds={2} />
            <Show when={s === 3} delay={1.4}><Tick at={[221, 26]} good /></Show>
            <Show when={s >= 4} delay={1.4}><T x={446} y={64} size={12.5} tone="hostile" weight={600} anchor="middle">open</T></Show>
            <Show when={s === 2}><T x={219} y={170} size={12.5}>same name on</T><T x={219} y={186} size={12.5}>both sides</T><T x={219} y={212} size={14} weight={600} tone="ok">yes</T></Show>
            <Show when={evil}><T x={219} y={170} size={12.5}>the badge</T><T x={219} y={186} size={12.5}>is genuine</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
