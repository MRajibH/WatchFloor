'use client';

import { useEffect, useState } from 'react';
import type { PythonLab } from '@content/labs/types.ts';
import { Icon } from '@/components/ui/icons';
import { Job } from '@/lib/worker';
import { Colour, Editor, type EngineProps } from '../shared';

type Reply = { type: 'done'; output: string; error: string | null; checks: Record<string, boolean> | null };

export default function PythonEngine({ lab, meet }: EngineProps<PythonLab>) {
  const [job] = useState(() => new Job<Reply>('py-worker.js', true));
  const [files] = useState(lab.files);
  const [code, setCode] = useState(lab.starter);
  const [state, setState] = useState<'loading' | 'ready' | 'running' | 'failed'>('loading');
  const [result, setResult] = useState<{ output: string; error: string | null } | null>(null);
  const [tries, setTries] = useState(0);
  const [answer, setAnswer] = useState(false);
  const [file, setFile] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    job.start().then(() => live && setState('ready'), () => live && setState('failed'));
    return () => { live = false; job.stop(); };
  }, [job]);

  const run = async () => {
    if (state === 'running' || state === 'loading') return;
    setState('running');
    try {
      const r = await job.ask({ code, check: lab.check, files, env: lab.env }, 12_000);
      setResult({ output: r.output, error: r.error });
      if (!r.error) for (const [goal, ok] of Object.entries(r.checks ?? {})) if (ok === true) meet(goal);
      setState('ready');
    } catch (e) {
      setResult({ output: '', error: (e as Error).message });
      setState('ready');
    }
    setTries((t) => t + 1);
  };

  return (
    <div className="px-5 py-5">
      <p className="mb-4 max-w-[70ch]">{lab.intro}</p>
      <div className="mb-4 flex flex-wrap items-center gap-2"><span className="text-text-2">Files:</span>{Object.keys(files).map((f) => <button key={f} type="button" className="btn font-mono text-sm" aria-expanded={file === f} onClick={() => setFile(file === f ? null : f)}>{f}</button>)}</div>
      {file && <pre tabIndex={0} aria-label={file} className="mb-4 max-h-56 overflow-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.85rem]">{files[file]}</pre>}
      <Editor value={code} onChange={setCode} onRun={run} label="Python code" lang="python" rows={Math.min(28, Math.max(14, lab.starter.split('\n').length))} />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className="btn btn-go" onClick={run} disabled={state === 'loading' || state === 'running'}><Icon name="play" size={18} />{state === 'running' ? 'Running…' : 'Run'}</button>
        {state === 'running' && <button type="button" className="btn" onClick={() => job.stop()}>Stop</button>}
        <button type="button" className="btn btn-quiet" onClick={() => { setCode(lab.starter); setResult(null); }}>Reset the code</button>
        <p role="status" className="text-text-2">{state === 'loading' && 'Starting Python. The first time takes a few seconds.'}{state === 'failed' && 'Python did not load. Check your connection, then press Run.'}</p>
      </div>
      <h4 className="mt-5 mb-1.5 text-lg">Output</h4>
      <pre tabIndex={0} aria-live="polite" className="min-h-24 overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.88rem] whitespace-pre-wrap">{result ? <>{result.output}{result.error && <span className="block text-hostile">{result.error}</span>}{!result.output && !result.error && <span className="text-text-3">The program ran and printed nothing.</span>}</> : <span className="text-text-3">Press Run to see what your program prints.</span>}</pre>
      {tries >= 3 && (answer ? <pre tabIndex={0} aria-label="One solution" className="mt-4 overflow-x-auto rounded-sm border border-line bg-ink-0 p-3 text-[0.88rem]"><Colour text={lab.solution} lang="python" /></pre> : <button type="button" className="btn btn-quiet mt-2 -ml-4" onClick={() => setAnswer(true)}>Show one solution</button>)}
    </div>
  );
}
