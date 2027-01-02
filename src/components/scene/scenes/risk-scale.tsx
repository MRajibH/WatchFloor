'use client';

import { Chip, Device, Move, Show, T, Tick, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Something worth protecting', text: 'The customer portal. If it stands still, no customer can see where a parcel is. An asset is anything whose loss would hurt.' },
  { title: 'Somebody or something that could harm it', text: 'A group that breaks into portals and sells the data. That is a threat. A flood would be one, too. You cannot switch threats off.' },
  { title: 'A weak point', text: 'An update is missing. That is a vulnerability. Without it, the threat finds no way in. Only when the two meet, there is a risk.' },
  { title: 'How likely, and how bad?', text: 'Everybody can reach the portal, and it holds all customers. Likely, and bad: top right. Now you can compare this worry with all the others.' },
  { title: 'A control makes it smaller', text: 'The update is installed, and the portal has its own network. The point moves down and to the left. It does not disappear. What is left is called residual risk.' },
  { title: 'And then somebody decides', text: 'Four answers are possible: make it smaller, hand it to somebody else, stop the activity, or live with it. Living with it is allowed, if the right person signs.' },
];
const x0 = 284;
const y0 = 46;
const size = 54;
/** Adds up to the place on the map: 0 is green, 4 is red. */
const fills = ['var(--ok-soft)', 'var(--ok-soft)', 'var(--signal-soft)', 'var(--hostile-soft)', 'var(--hostile-soft)'];

export default function RiskScale() {
  return (
    <ScenePlayer title="From a worry to a decision" steps={steps} height={290}>
      {(s) => {
        const at = s >= 4 ? [x0 + size * 0.5, y0 + size * 1.5] : [x0 + size * 2.5, y0 + size * 0.5];
        return (
          <>
            <Show when={s < 5}>
              <Device at={[62, 52]} kind="server" label="Portal" tone={s === 0 ? 'signal' : 'plain'} />
              <T x={102} y={48} anchor="start" size={13} weight={500}>Asset</T><T x={102} y={66} anchor="start" size={12}>worth protecting</T>
              <Show when={s >= 1}><Device at={[62, 142]} kind="person" label="Thieves" tone={s === 1 ? 'hostile' : 'plain'} /><T x={102} y={138} anchor="start" size={13} weight={500}>Threat</T><T x={102} y={156} anchor="start" size={12}>could do harm</T></Show>
              <Show when={s >= 2}><Device at={[62, 232]} kind="box" label="Old version" tone={s === 2 ? 'signal' : s >= 4 ? 'ok' : 'plain'} /><T x={102} y={228} anchor="start" size={13} weight={500}>Vulnerability</T><T x={102} y={246} anchor="start" size={12}>{s >= 4 ? 'closed' : 'the way in'}</T></Show>
            </Show>
            <g>
              {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={x0 + c * size} y={y0 + r * size} width={size - 3} height={size - 3} rx={3} fill={s >= 3 ? fills[c + 2 - r] : 'var(--ink-0)'} stroke="var(--line-strong)" />))}
              {['bad', 'medium', 'small'].map((t, i) => <T key={t} x={x0 - 8} y={y0 + i * size + 30} size={12} anchor="end">{t}</T>)}
              {['rare', 'possible', 'likely'].map((t, i) => <T key={t} x={x0 + i * size + 25} y={y0 + 3 * size + 13} size={12}>{t}</T>)}
              <T x={x0 + 78} y={y0 - 16} size={13} weight={500}>Risk = likely × bad</T>
              <Show when={s < 3}><T x={x0 + 78} y={y0 + size * 1.5 + 12} size={34} weight={600} tone="signal">?</T></Show>
              <Show when={s >= 3}><Move x={at[0]! - 2} y={at[1]! - 2}><circle r="13" fill={`var(--${s >= 4 ? 'signal' : 'hostile'})`} stroke="var(--ink-0)" strokeWidth="2" /></Move></Show>
              <Show when={s === 4}><T x={x0 + 78} y={y0 + 3 * size + 42} size={12.5} tone="signal" weight={500}>what is left: residual risk</T></Show>
            </g>
            <Show when={s === 5}>
              <Zone x={8} y={14} w={216} h={262} title="What do we do with it?" />
              {[['Reduce', 'update, MFA, backup'], ['Transfer', 'insurance, a contract'], ['Avoid', 'switch the thing off'], ['Accept', 'signed by the owner']].map(([a, b], i) => <g key={a}><Chip x={18} y={46 + i * 56} w={72} h={38} tone={i === 0 ? 'ok' : 'plain'}>{a}</Chip><T x={98} y={69 + i * 56} size={12} anchor="start">{b}</T></g>)}
            </Show>
            <Show when={s === 5}><Tick at={[x0 + 16, y0 + 3 * size + 40]} good /><T x={x0 + 32} y={y0 + 3 * size + 45} size={12.5} anchor="start" weight={500}>known, and signed</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
