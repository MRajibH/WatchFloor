'use client';

import { Show, T, type Tone } from '../parts';
import { ScenePlayer } from '../player';

const tactics = ['Reconnaissance', 'Resource Development', 'Initial Access', 'Execution', 'Persistence', 'Privilege Escalation', 'Stealth', 'Defense Impairment', 'Credential Access', 'Discovery', 'Lateral Movement', 'Collection', 'Command and Control', 'Exfiltration', 'Impact'];
const amara = [2, 6, 11];
const server = [4, 6, 8, 12];
const noor = [2, 3, 4, 5, 7, 8, 9, 12];
const steps = [
  { title: 'Fifteen goals', text: 'Each box is a tactic: something that attackers want at one moment. The order is helpful, but nobody has to follow it. Attackers jump, repeat, and leave things out.' },
  { title: 'Amara’s mailbox', text: 'A fake page, a hidden inbox rule, and a search for invoices. Three boxes. A small case, and a very expensive one if nobody looks.' },
  { title: 'The web server', text: 'A password guessed after 212 attempts, an account and a service for coming back, boring names to hide behind, and a line to the outside. Four boxes, and only one in common with Amara.' },
  { title: 'Noor’s laptop', text: 'Seven minutes, eight boxes. They tried to become administrator, looked around, asked for tickets, and emptied the log on their way.' },
  { title: 'Three cases on one page', text: 'Now you see what the single cases did not show. Five boxes came up twice: initial access, persistence, stealth, credential access, and command and control. That is where the next hour of work is worth most.' },
  { title: 'And where are we blind?', text: 'Empty boxes have two possible reasons: it did not happen, or nobody would have seen it. For lateral movement and exfiltration, we do not know. This is the most useful sentence on the whole map.' },
];

export default function AttackMap() {
  return (
    <ScenePlayer title="One month on the ATT&CK map" steps={steps} height={290}>
      {(s) => {
        const count = tactics.map((_, i) => [amara, server, noor].filter((c) => c.includes(i)).length);
        return (
          <>
            {tactics.map((t, i) => {
              const now = s === 1 ? amara.includes(i) : s === 2 ? server.includes(i) : s === 3 ? noor.includes(i) : false;
              const blind = s === 5 && (i === 10 || i === 13);
              const n = s >= 4 ? count[i]! : 0;
              const tone: Tone = blind ? 'signal' : now || n >= 2 ? 'hostile' : 'plain';
              const fill = tone === 'plain' ? (n === 1 ? 'var(--hostile-soft)' : 'var(--ink-0)') : `var(--${tone}-soft)`;
              const x = 10 + (i % 3) * 156;
              const y = 10 + Math.floor(i / 3) * 52;
              return (
                <g key={t}>
                  <rect x={x} y={y} width={148} height={44} rx={4} fill={fill} stroke={tone === 'plain' ? 'var(--line-strong)' : `var(--${tone})`} strokeWidth={tone === 'plain' ? 1 : 2} strokeDasharray={blind ? '5 3' : undefined} />
                  <T x={x + 10} y={y + 27} size={12} anchor="start" weight={tone === 'plain' ? 400 : 600}>{t}</T>
                  <Show when={n > 0 && !blind} from={0}>{Array.from({ length: n }, (_, k) => <circle key={k} cx={x + 138 - k * 11} cy={y + 10} r="4" fill="var(--hostile)" />)}</Show>
                  <Show when={blind}><T x={x + 134} y={y + 28} size={17} weight={700} tone="signal">?</T></Show>
                </g>
              );
            })}
          </>
        );
      }}
    </ScenePlayer>
  );
}
