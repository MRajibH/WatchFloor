'use client';

import { type KeyboardEvent, type ReactNode, useEffect, useId, useState } from 'react';
import { Icon } from '@/components/ui/icons';
import { RichText } from '@/components/ui/rich-text';
import { MotionRoot } from './motion-root';
import { SpeedContext } from './parts';
import { useStarted } from '@/lib/use-started';

export type Step = { title: string; text: string };

/** Time to read a caption before Play moves on, at a relaxed pace. */
/** A title that is a question keeps its own mark. */
const sentence = (title: string) => `${title}${/[?!.]$/.test(title) ? '' : '.'} `;
const readingTime = (s: Step) => Math.max(3200, (s.title.split(' ').length + s.text.split(' ').length) * 330 + 1100);

/**
 * Every animated explainer uses this player. The learner sets the pace: "Next"
 * is the main control and Play is optional. A scene is drawn from its step
 * number alone, so jumping back and forth always shows the right picture.
 */
export function ScenePlayer({ title, steps, children, height = 280 }: { title: string; steps: Step[]; children: (step: number) => ReactNode; height?: number }) {
  const id = useId();
  const [step, setStep] = useState(0);
  const started = useStarted();
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const last = steps.length - 1;
  const current = steps[step]!;

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (step >= last) setPlaying(false);
      else setStep(step + 1);
    }, readingTime(steps[step]!) / speed);
    return () => clearTimeout(timer);
  }, [playing, step, speed, steps, last]);

  const go = (to: number) => { setPlaying(false); setStep(Math.max(0, Math.min(last, to))); };
  const play = () => { if (step === last) setStep(0); setPlaying(!playing); };
  const onKey = (e: KeyboardEvent) => {
    if ((e.target as HTMLElement).tagName === 'INPUT') return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(step + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(step - 1); }
  };

  return (
    <figure aria-label={`Animated explainer: ${title}`} onKeyDown={onKey} className="not-prose max-w-[52rem] overflow-hidden rounded-md border border-line-strong bg-ink-1" data-pagefind-ignore data-scene>
      <div className="stage border-b border-line">
        <MotionRoot speed={speed}>
          <SpeedContext value={speed}>
            <svg viewBox={`0 0 480 ${height}`} role="img" aria-labelledby={`${id}t`} aria-describedby={`${id}c`} className="block w-full select-none">
              <title id={`${id}t`}>{title}</title>
              {children(step)}
            </svg>
          </SpeedContext>
        </MotionRoot>
      </div>
      <div className="px-4 pt-4 pb-3 sm:px-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-3">
          <button type="button" className="btn btn-icon" onClick={() => go(step - 1)} disabled={step === 0} aria-label="Previous step"><Icon name="back" /></button>
          {step < last
            ? <button type="button" className="btn btn-go" onClick={() => go(step + 1)}>Next<Icon name="next" size={18} /></button>
            : <button type="button" className="btn" onClick={() => go(0)}><Icon name="restart" size={18} />Start again</button>}
          <button type="button" className="btn btn-icon btn-quiet" onClick={play} aria-label={playing ? 'Pause' : 'Play all steps'}><Icon name={playing ? 'pause' : 'play'} /></button>
          <input type="range" disabled={!started} min={0} max={last} value={step} onChange={(e) => go(Number(e.target.value))} aria-label="Step" aria-valuetext={`Step ${step + 1} of ${steps.length}: ${current.title}`} className="scrub mx-1 min-w-24 flex-1 max-sm:order-last max-sm:mx-0 max-sm:basis-full" style={{ '--at': `${(step / last) * 100}%` } as React.CSSProperties} />
          <span className="font-mono text-sm text-text-2 max-sm:ml-auto">{step + 1}/{steps.length}</span>
          <button type="button" className="btn btn-quiet px-2 font-mono text-sm" onClick={() => setSpeed(speed === 1 ? 1.5 : speed === 1.5 ? 0.6 : 1)} aria-label={`Speed ${speed} times. Change speed`}>{speed}×</button>
        </div>
        <figcaption id={`${id}c`} aria-live="polite" className="mt-3 min-h-[6.2rem] max-w-[66ch] sm:min-h-[4.9rem]">
          <span className="font-semibold">{sentence(current.title)}</span><span className="text-text-2"><RichText>{current.text}</RichText></span>
        </figcaption>
      </div>
      <details className="border-t border-line text-text-2">
        <summary className="px-5 py-2.5 text-[0.95rem]">Read all the steps as text</summary>
        <ol className="list-decimal space-y-1.5 px-5 pb-4 pl-10">{steps.map((s) => <li key={s.title}><span className="font-medium text-text">{sentence(s.title)}</span><RichText>{s.text}</RichText></li>)}</ol>
      </details>
    </figure>
  );
}
