'use client';

import { Chip, Device, Flow, Move, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Your folder', text: 'Four files. Two are for the world, one is a secret key, and one is a log with real names. Git does nothing until you ask it to.' },
  { title: 'What stays out', text: 'The file .gitignore lists what Git must never take. Write it first, before anything else, because what was never in does not have to be taken out.' },
  { title: 'Choose: git add', text: 'The waiting room holds what will go into the next version. Look at it with git diff --staged. This is the cheapest moment to notice a mistake.' },
  { title: 'Record: git commit', text: 'A commit is a photograph of the project, with a name, a time, and a sentence. It points back to the one before. Nothing in it can be changed in secret.' },
  { title: 'Try something: a branch', text: 'A branch is a second line of photographs. Your experiment grows there, and main stays as it is, until you merge the two.' },
  { title: 'Share: git push', text: 'Only now does anything leave your computer. And it is not only the last photograph that goes, but all of them. A key that you removed yesterday is still in the one from before.' },
];
const files: [string, boolean][] = [['signin_report.py', true], ['README.md', true], ['.env', false], ['signins.log', false]];

export default function GitStages() {
  return (
    <ScenePlayer title="From your folder to the world" steps={steps} height={296}>
      {(s) => (
        <>
          <Zone x={8} y={10} w={146} h={182} title="Folder" tone={s === 0 ? 'signal' : 'plain'} /><Zone x={164} y={10} w={146} h={182} title="Waiting room" tone={s === 2 ? 'signal' : 'plain'} /><Zone x={320} y={10} w={152} h={182} title="Commits" tone={s === 3 ? 'signal' : 'plain'} />
          {files.map(([n, good], i) => <g key={n}><Chip x={18} y={38 + i * 37} w={126} h={28} mono size={12} tone={good ? (s === 0 ? 'friendly' : 'plain') : 'hostile'}>{n}</Chip><Show when={!good && s >= 1}><path d={`M14 ${52 + i * 37}h134`} stroke="var(--hostile)" strokeWidth="2" /></Show></g>)}
          {[0, 1].map((i) => <Show key={i} when={s === 2}><Move x={s >= 2 ? 156 : 0}><Chip x={18} y={38 + i * 37} w={126} h={28} mono size={12} tone="signal">{files[i]![0]}</Chip></Move></Show>)}
          <Show when={s >= 1 && s < 3}><Chip x={18} y={204} w={126} h={28} mono size={12} tone="ok">.gitignore</Chip></Show>
          {[0, 1, 2].map((i) => <Show key={i} when={s >= 3}><g><circle cx={342} cy={64 + i * 48} r={9} fill={i === 2 && s === 3 ? 'var(--signal)' : 'var(--ok)'} />{i < 2 && <path d={`M342 ${73 + i * 48}v30`} stroke="var(--ok)" strokeWidth="2.5" />}<T x={358} y={68 + i * 48} size={12} mono anchor="start">{['e12a0fb', 'd827010', '3501ffb'][i]}</T></g></Show>)}
          <Show when={s === 4}><path d="M349 119C362 138 380 136 436 136" stroke="var(--signal)" strokeWidth="2.5" fill="none" /><circle cx={445} cy={136} r={9} fill="var(--signal)" /><T x={445} y={164} size={12.5} tone="signal" weight={600}>idea</T></Show>
          <Show when={s === 5}><Device at={[240, 250]} kind="cloud" label="GitHub" tone="ok" size={0.8} /><Wire points={[[396, 192], [396, 250], [262, 250]]} on tone="ok" /><Flow path={[[396, 200], [396, 250], [330, 250]]} show={s === 5} label="3 commits" tone="ok" seconds={1.6} /><Device at={[70, 250]} kind="key" label="stays here" tone="hostile" size={0.8} /><Wire points={[[92, 250], [170, 250]]} on tone="hostile" /><Tick at={[184, 250]} good={false} /></Show>
          <Show when={s < 5}><T x={240} y={276} size={13} mono weight={600}>{['git status', '.gitignore', 'git add .', 'git commit -m "…"', 'git switch -c idea'][s] ?? ''}</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
