'use client';

import { Chip, Move, Show, T } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'A long log', text: 'Each line is one visit to the website. You want to know who came most often. Reading does not help. There are too many lines.' },
  { title: "awk '{print $1}'", text: 'The first tool keeps only the first part of each line, the address, and throws the rest away.' },
  { title: 'sort', text: 'The second tool puts equal lines next to each other. This looks unimportant, but the next tool needs it.' },
  { title: 'uniq -c', text: 'The third tool merges equal lines that touch, and writes in front how many there were.' },
  { title: 'sort -rn', text: 'The last tool sorts by number, the biggest first. The answer is now in the first line.' },
  { title: 'Small tools, joined', text: 'Each tool does one simple thing. The | sign hands the result of one to the next. With ten small tools you can answer thousands of different questions.' },
];
const rows = [['.91', '/admin'], ['.14', '/portal'], ['.91', '/.env'], ['.27', '/track'], ['.91', '/test'], ['.14', '/']];
const tools = ["awk '{print $1}'", 'sort', 'uniq -c', 'sort -rn'];
/** Where each of the six lines stands at every step. Equal lines share a place once they are merged. */
const place = [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5], [3, 0, 4, 2, 5, 1], [2, 0, 2, 1, 2, 0], [0, 1, 0, 2, 0, 1], [0, 1, 0, 2, 0, 1]];
const counts: Record<string, number> = { '.91': 3, '.14': 2, '.27': 1 };

export default function PipeFlow() {
  return (
    <ScenePlayer title="A pipe of small tools" steps={steps} height={290}>
      {(s) => (
        <>
          <Chip x={14} y={12} w={96} h={28} mono size={12} tone={s === 0 ? 'signal' : 'plain'}>access.log</Chip>
          {tools.map((t, i) => <Show key={t} when={s > i}><T x={120 + [0, 144, 202, 278][i]!} y={31} size={15} tone="signal" weight={600}>|</T><Chip x={128 + [0, 144, 202, 278][i]!} y={12} w={[126, 42, 60, 66][i]!} h={28} mono size={12} tone={s === i + 1 ? 'signal' : 'plain'}>{t}</Chip></Show>)}
          {rows.map(([ip, page], i) => {
            const merged = s >= 3;
            const bad = ip === '.91' && s >= 4;
            return (
              <Move key={i} x={s === 0 ? 40 : 150} y={58 + place[s]![i]! * (merged ? 46 : 36)}>
                {merged && <Chip x={-58} y={0} w={48} h={30} mono size={15} tone={bad ? 'hostile' : 'friendly'}>{counts[ip!]}</Chip>}
                <Chip x={0} y={0} w={140} h={30} mono size={12.5} tone={bad ? 'hostile' : s >= 1 ? 'friendly' : 'plain'}>{`192.0.2${ip}`}</Chip>
                <Show when={s === 0}><Chip x={146} y={0} w={92} h={30} mono size={12}>{page}</Chip><Chip x={244} y={0} w={150} h={30} mono size={12}>{ip === '.91' ? '404 python-requests' : '200 Mozilla/5.0'}</Chip></Show>
              </Move>
            );
          })}
          <Show when={s >= 4}><T x={306} y={78} size={13} anchor="start" tone="hostile">came most often</T></Show>
          <Show when={s === 5}><T x={240} y={238} size={14} weight={600}>four tools, one answer</T></Show>
        </>
      )}
    </ScenePlayer>
  );
}
