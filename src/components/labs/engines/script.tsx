'use client';

import { useState } from 'react';
import type { ScriptLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { goalsMet, runScript } from '@/lib/engines/shell/script-lab';
import { Colour, Editor, type EngineProps } from '../shared';

/** Write a Bash script and run it. Every run starts on a fresh copy of the server. */
export default function ScriptEngine({ lab, meet }: EngineProps<ScriptLab>) {
  const [code, setCode] = useState(lab.starter);
  const [args, setArgs] = useState('');
  const [result, setResult] = useState<{ line: string; out: string; code: number } | null>(null);
  const [tries, setTries] = useState(0);
  const [answer, setAnswer] = useState(false);

  const run = (given = args) => {
    const r = runScript(lab, code, given);
    setResult({ line: `./${lab.file} ${given}`.trim(), ...r });
    for (const goal of goalsMet(lab, code)) meet(goal);
    setTries((t) => t + 1);
  };

  return (
    <div className="px-5 py-5">
      <p className="mb-4 max-w-[70ch]">{lab.intro}</p>
      <p className="mb-1.5 font-mono text-sm text-text-2">{lab.file}</p>
      <Editor value={code} onChange={setCode} onRun={() => run()} label={`The script ${lab.file}`} lang="bash" rows={22} />
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <button type="button" className="btn btn-go" onClick={() => run()}><Icon name="play" size={18} />Run the script</button>
        <div className="min-w-0 flex-1 basis-56"><label htmlFor={`${lab.id}-args`} className="mb-1 block text-[0.95rem] text-text-2">With this after its name</label><input id={`${lab.id}-args`} className="field font-mono" value={args} onChange={(e) => setArgs(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && run()} autoComplete="off" autoCapitalize="off" spellCheck={false} /></div>
        <button type="button" className="btn btn-quiet" onClick={() => { setCode(lab.starter); setResult(null); }}>Reset the script</button>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.95rem]"><span className="text-text-3">Try:</span>{lab.tries.map((t) => <button key={t} type="button" className="text-left font-mono text-signal underline underline-offset-4" onClick={() => { setArgs(t); run(t); }}>{`./${lab.file} ${t}`.trim()}</button>)}</div>
      <h4 className="mt-5 mb-1.5 text-lg">On the screen</h4>
      <pre tabIndex={0} aria-live="polite" className="max-h-96 min-h-28 overflow-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.88rem] whitespace-pre-wrap">{result ? <><span className="text-friendly">$</span> {result.line}{'\n'}<span className="text-text-2">{result.out}</span>{result.out && '\n'}<span className={result.code ? 'text-hostile' : 'text-ok'}>exit code {result.code}</span></> : <span className="text-text-3">Run the script to see what it prints.</span>}</pre>
      {tries >= 3 && (answer ? <pre tabIndex={0} aria-label="One solution" className="mt-4 overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.88rem]"><Colour text={lab.solution} lang="bash" /></pre> : <button type="button" className="btn btn-quiet mt-2 -ml-4" onClick={() => setAnswer(true)}>Show one solution</button>)}
    </div>
  );
}
