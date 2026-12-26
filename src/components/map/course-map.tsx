'use client';

import Link from 'next/link';
import { Icon, type IconName } from '@/components/ui/icons';
import { courseIndex, moduleHref } from '@/lib/content';
import type { ModuleIndex } from '@/lib/content/schema';
import { useProgress } from '@/lib/progress/store';
import { type ModuleState, moduleState } from '@/lib/progress/summary';

const icons: Record<string, IconName> = {
  m00: 'person', m01: 'grid', m02: 'external', m03: 'menu', m04: 'grid', m05: 'gear', m06: 'shield', m07: 'lock', m08: 'book', m09: 'alert',
  m10: 'search', m11: 'clock', m12: 'note', m13: 'upload', m14: 'hint', m15: 'briefcase', m16: 'person', m17: 'shield',
};
const look: Record<ModuleState, string> = {
  done: 'border-ok bg-ok-soft', started: 'border-signal bg-signal-soft', ready: 'border-line-strong bg-ink-1 hover:border-text-3', planned: 'border-dashed border-line-strong bg-ink-0 text-text-3 hover:border-text-3',
};
const say: Record<ModuleState, string> = { done: 'Protected', started: 'In progress', ready: 'Ready', planned: 'Coming' };

function Node({ mod, state, done }: { mod: ModuleIndex; state: ModuleState; done: number }) {
  const ready = mod.lessons.filter((l) => l.ready).length;
  return (
    <Link href={moduleHref(mod)} className={`relative z-10 flex h-full flex-col rounded-md border-[1.5px] p-3.5 no-underline transition-colors ${look[state]}`}>
      <span className="flex items-center justify-between font-mono text-xs"><span className={state === 'planned' ? '' : 'text-text-2'}>{mod.number === null ? 'Track' : `Module ${mod.number}`}</span>
        <Icon name={state === 'done' ? 'check' : (icons[mod.id] ?? 'arrow')} size={18} className={state === 'done' ? 'text-ok' : state === 'started' ? 'text-signal' : 'text-text-3'} /></span>
      <span className="mt-2 font-display text-[1.02rem] leading-tight font-semibold">{mod.title.replace('Track: ', '').replace(/^./, (c) => c.toUpperCase())}</span>
      <span className="mt-auto pt-3 text-[0.85rem]"><span className={state === 'done' ? 'text-ok' : ''}>{state === 'ready' && ready < mod.lessons.length ? `Preview: ${ready} of ${mod.lessons.length} lessons` : `${mod.asset}: ${say[state].toLowerCase()}`}</span>{state === 'started' && `, ${done} of ${mod.lessons.length}`}</span>
    </Link>
  );
}

/**
 * The course as the company's network. The route snakes through 18 modules,
 * and each finished one brings part of Lanternfish under protection.
 */
export function CourseMap() {
  const lessons = useProgress((s) => s.lessons);
  const core = courseIndex.filter((m) => m.part <= 6).map((mod) => ({ mod, ...moduleState(mod, lessons) }));
  const tracks = courseIndex.filter((m) => m.part === 7).map((mod) => ({ mod, ...moduleState(mod, lessons) }));
  const rows = [0, 1, 2].map((r) => core.slice(r * 6, r * 6 + 6));
  const first = core.findIndex((x) => x.state !== 'done');
  const reached = first < 0 ? core.length - 1 : Math.max(0, first - (core[first]!.state === 'planned' && first > 0 ? 1 : 0));

  // Centre of each stop on a 600 by 300 grid, turning at the end of each row.
  const stop = (i: number) => { const row = Math.floor(i / 6); const col = i % 6; return [50 + (row % 2 ? 5 - col : col) * 100, 50 + row * 100] as const; };
  const line = (to: number) => core.slice(0, to + 1).map((_, i) => `${i ? 'L' : 'M'}${stop(i).join(' ')}`).join('');

  return (
    <div>
      <div className="relative hidden xl:block">
        <svg viewBox="0 0 600 300" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 size-full">
          <path d={line(core.length - 1)} fill="none" stroke="var(--line-strong)" strokeWidth="2" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" />
          {reached > 0 && <path d={line(reached)} fill="none" stroke="var(--signal)" strokeWidth="3" vectorEffect="non-scaling-stroke" />}
        </svg>
        <ol className="grid grid-cols-6">
          {rows.flatMap((row, r) => (r % 2 ? [...row].reverse() : row).map((x) => <li key={x.mod.id} style={{ order: r * 6 + (r % 2 ? 5 - row.indexOf(x) : row.indexOf(x)) }} className="h-[11.5rem] px-3 py-5"><Node {...x} /></li>))}
        </ol>
      </div>
      <ol className="space-y-2.5 xl:hidden">{core.map((x) => <li key={x.mod.id}><Node {...x} /></li>)}</ol>
      <h2 className="mt-10 mb-4 text-xl xl:px-3">Then pick a track</h2>
      <ol className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5 xl:gap-0">{tracks.map((x) => <li key={x.mod.id} className="xl:px-3"><Node {...x} /></li>)}</ol>
    </div>
  );
}
