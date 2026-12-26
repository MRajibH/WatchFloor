'use client';

import { Chip, Device, Flow, Show, T, Tick, Wire } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'Source code', text: 'Developers write source code: text that people can read. Most of it is not their own. A modern app uses hundreds of ready-made parts from strangers.' },
  { title: 'Build', text: 'A build server turns the source into a program the processor can run, and packs it into an installer.' },
  { title: 'Sign', text: 'The maker signs the installer with a private key. The signature proves who made it, and that nobody has changed it since.' },
  { title: 'Download and check', text: 'Your computer downloads the installer and checks the signature. It matches, so the program may be installed.' },
  { title: 'Changed on the way', text: 'Here someone changed the file on a download mirror. The signature no longer matches, and the system refuses. This is why you check.' },
  { title: 'Changed at the source', text: 'Worse: an attacker slips bad code into one of those ready-made parts before the build. Now the maker signs it, and every check passes. This is a supply chain attack.' },
  { title: 'So you do both', text: 'Check signatures and hashes, install updates quickly, know which parts your software is made of, and watch how programs behave after they are installed.' },
];

export default function SoftwareSupply() {
  return (
    <ScenePlayer title="How software reaches you" steps={steps} height={270}>
      {(s) => (
        <>
          <Wire points={[[86, 90], [152, 90]]} on={s >= 1} /><Wire points={[[204, 90], [270, 90]]} on={s >= 2} /><Wire points={[[322, 90], [398, 90]]} on={s >= 3} tone={s === 4 || s === 5 ? 'hostile' : 'signal'} />
          <Device at={[60, 90]} kind="file" label="Source" tone={s === 0 ? 'signal' : s === 5 ? 'hostile' : 'plain'} />
          <Device at={[178, 90]} kind="server" label="Build" tone={s === 1 ? 'signal' : s === 5 ? 'hostile' : 'plain'} />
          <Device at={[296, 90]} kind="key" label="Sign" tone={s === 2 ? 'signal' : 'plain'} />
          <Device at={[424, 90]} kind="laptop" label="You" tone={s === 3 ? 'ok' : s === 5 ? 'hostile' : s === 6 ? 'ok' : 'plain'} />
          <Flow path={[[86, 90], [150, 90]]} show={s === 1} stay={false} /><Flow path={[[204, 90], [268, 90]]} show={s === 2} stay={false} />
          <Flow path={[[322, 90], [396, 90]]} show={s === 3} tone="ok" stay={false} /><Flow path={[[322, 90], [368, 90]]} show={s === 4} tone="hostile" />
          {[0, 1, 2, 3, 4].map((i) => <Show key={i} when={s === 0 || s >= 5}><Chip x={18 + (i % 3) * 30} y={160 + Math.floor(i / 3) * 26} w={25} h={21} tone={s === 5 && i === 3 ? 'hostile' : 'plain'}>{' '}</Chip></Show>)}
          <Show when={s === 0 || s >= 5}><T x={62} y={232} size={12}>parts from others</T></Show>
          <Show when={s >= 2 && s <= 4}><Chip x={234} y={26} w={124} h={26} mono size={12} tone="friendly">sig 9f2c…71</Chip></Show>
          <Show when={s === 3}><Tick at={[424, 168]} good /><T x={424} y={194} size={12.5}>matches</T></Show>
          <Show when={s === 4} delay={0.8}><Tick at={[424, 168]} good={false} /><T x={424} y={194} size={12.5}>refused</T></Show>
          <Show when={s === 5}><Tick at={[424, 168]} good /><T x={424} y={194} size={12.5}>signature is fine</T><T x={250} y={180} size={13.5} tone="hostile" weight={600}>bad part, good signature</T></Show>
          <Show when={s === 6}><Chip x={150} y={164} w={78} tone="ok">check</Chip><Chip x={238} y={164} w={78} tone="ok">update</Chip><Chip x={150} y={200} w={78} tone="ok">list parts</Chip><Chip x={238} y={200} w={78} tone="ok">watch</Chip></Show>
        </>
      )}
    </ScenePlayer>
  );
}
