'use client';

import Link from 'next/link';
import type { PartPlan } from '@content/course.ts';
import { Icon } from '@/components/ui/icons';
import { courseIndex, moduleHref, moduleLabel } from '@/lib/content';
import type { ModuleIndex } from '@/lib/content/schema';
import { useProgress } from '@/lib/progress/store';

export function LessonRows({ mod }: { mod: ModuleIndex }) {
  const lessons = useProgress((s) => s.lessons);
  return (
    <ol className="divide-y divide-line border-y border-line">
      {mod.lessons.map((l, i) => {
        const done = Boolean(lessons[l.id]?.doneAt);
        const row = <><span className="w-6 shrink-0 font-mono text-sm text-text-3">{done ? <Icon name="check" size={18} className="text-ok" /> : i + 1}</span><span className="flex-1">{l.title}{done && <span className="sr-only"> (finished)</span>}</span><span className="shrink-0 font-mono text-sm text-text-3">{l.ready ? `${l.minutes} min` : 'coming'}</span></>;
        return <li key={l.id}>{l.ready ? <Link href={`/learn/${mod.slug}/${l.slug}/`} className="flex min-h-12 items-center gap-3 py-2 no-underline hover:bg-ink-1">{row}</Link> : <span className="flex min-h-12 items-center gap-3 py-2 text-text-3">{row}</span>}</li>;
      })}
    </ol>
  );
}

export function ModuleList({ part }: { part: PartPlan }) {
  const mods = courseIndex.filter((m) => m.part === part.number);
  return (
    <section aria-labelledby={`part-${part.number}`}>
      <h3 id={`part-${part.number}`} className="text-2xl">Part {part.number}: {part.title}</h3>
      <p className="mt-1 mb-4 text-text-2">{part.summary}</p>
      {mods.map((mod) => (
        <details key={mod.id} className="group border-t border-line" open={mod.id === 'm00'}>
          <summary className="flex list-none items-baseline gap-x-4 gap-y-1 py-4 max-sm:flex-wrap [&::-webkit-details-marker]:hidden">
            <span className="w-24 shrink-0 font-mono text-sm text-text-3">{moduleLabel(mod)}</span><span className="flex-1 font-display text-lg font-semibold">{mod.title}</span>
            <span className="font-mono text-sm text-text-2">{mod.lessons.length} lessons, {mod.hours} h</span><Icon name="down" className="self-center transition-transform group-open:rotate-180" />
          </summary>
          <div className="pb-6 sm:pl-28"><p className="mb-4 max-w-[62ch] text-text-2">{mod.outcome} <Link href={moduleHref(mod)} className="link">About this module</Link></p><LessonRows mod={mod} /></div>
        </details>
      ))}
    </section>
  );
}
