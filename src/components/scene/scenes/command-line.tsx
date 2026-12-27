'use client';

import { Chip, Flow, Show, T, Tick, Wire, Zone } from '../parts';
import { ScenePlayer } from '../player';

const steps = [
  { title: 'The prompt', text: 'The shell waits for you. The prompt says who you are, on which computer, and in which folder. The $ sign means that you are a normal user.' },
  { title: 'You type a line', text: 'ls -l /etc. Nothing has happened yet. The shell only starts to work when you press Enter.' },
  { title: 'Cut into words', text: 'The shell cuts the line at the spaces. The first word is the command. Everything after it goes to that command as extra information.' },
  { title: 'Find the program', text: 'ls is a program on the disk. The shell looks for it in a short list of folders called PATH, one after another, and finds /usr/bin/ls.' },
  { title: 'Run it', text: 'The program runs as a new process, with your rights. It reads the folder /etc and prints the names.' },
  { title: 'A number at the end', text: 'Every command leaves a number behind. 0 means that all went well. Anything else is an error. Scripts use this number to decide what to do next.' },
  { title: 'If you make a mistake', text: 'lls is not in any of the folders, so the shell says “command not found”. Nothing broke. Read the message, fix the word, try again.' },
];

export default function CommandLine() {
  return (
    <ScenePlayer title="What happens when you press Enter" steps={steps} height={285}>
      {(s) => {
        const wrong = s === 6;
        return (
          <>
            <Zone x={14} y={14} w={452} h={52} />
            <T x={28} y={46} anchor="start" mono size={13} tone="friendly">trainee@lf-web-01:~$</T>
            <Show when={s >= 1}><T x={196} y={46} anchor="start" mono size={14}>{wrong ? 'lls -l /etc' : 'ls -l /etc'}</T></Show>
            <Show when={s >= 2}>
              {[[wrong ? 'lls' : 'ls', 'what', 44], ['-l', 'how', 128], ['/etc', 'to what', 212]].map(([t, n, x], i) => <g key={n as string}><Chip x={x as number} y={92} w={72} h={32} mono size={14} tone={i === 0 ? (wrong ? 'hostile' : 'signal') : 'friendly'}>{t as string}</Chip><T x={(x as number) + 36} y={142} size={12}>{n as string}</T></g>)}
            </Show>
            <Show when={s >= 3}>
              <T x={14} y={178} anchor="start" size={12} weight={600}>PATH</T>
              {['/usr/local/bin', '/usr/bin', '/bin'].map((p, i) => <Chip key={p} x={14 + i * 128} y={188} w={118} h={28} mono size={12} tone={!wrong && i === 1 ? 'ok' : wrong ? 'hostile' : 'plain'}>{p}</Chip>)}
            </Show>
            <Flow path={[[80, 126], [73, 174], [201, 174]]} show={s === 3} label="ls?" seconds={1.8} />
            <Show when={s >= 4 && !wrong}><Wire points={[[201, 218], [201, 238]]} on /><Chip x={14} y={240} w={374} h={30} mono size={12} align="start" tone="ok">hosts  passwd  ssh  nginx  cron.d  …</Chip></Show>
            <Show when={s === 5}><Chip x={398} y={240} w={68} h={30} mono tone="signal">0</Chip><T x={432} y={232} size={12}>exit code</T></Show>
            <Show when={wrong} delay={0.6}><Tick at={[408, 202]} good={false} /><Chip x={14} y={240} w={374} h={30} mono size={12} align="start" tone="hostile">lls: command not found</Chip><Chip x={398} y={240} w={68} h={30} mono tone="hostile">127</Chip><T x={432} y={232} size={12}>exit code</T></Show>
          </>
        );
      }}
    </ScenePlayer>
  );
}
