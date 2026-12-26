'use client';

import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { courseIndex, moduleHref } from '@/lib/content';
import type { Heading } from '@/lib/content/schema';
import { useProgress } from '@/lib/progress/store';

/** The lesson list, drawn as a signal line. Finished lessons light up. */
function List({ moduleId, current, headings }: { moduleId: string; current: string; headings: Heading[] }) {
  const mod = courseIndex.find((m) => m.id === moduleId)!;
  const lessons = useProgress((s) => s.lessons);
  return (
    <ol className="relative">
      {mod.lessons.map((l, i) => {
        const done = Boolean(lessons[l.id]?.doneAt);
        const here = l.id === current;
        return (
          <li key={l.id} className="relative pl-8">
            {i < mod.lessons.length - 1 && <span aria-hidden="true" className={`absolute top-5 bottom-[-0.7rem] left-[0.56rem] w-0.5 ${done ? 'bg-signal' : 'bg-line'}`} />}
            <span aria-hidden="true" className={`absolute top-[0.55rem] left-0 grid size-5 place-items-center rounded-full border-2 bg-ink-0 ${done ? 'border-signal bg-signal-fill text-on-signal' : here ? 'border-signal' : l.ready ? 'border-line-strong' : 'border-dashed border-line-strong'}`}>
              {done ? <Icon name="check" size={13} /> : here ? <span className="size-2 rounded-full bg-signal" /> : null}
            </span>
            {l.ready
              ? <Link href={`/learn/${mod.slug}/${l.slug}/`} aria-current={here ? 'page' : undefined} className={`block py-1.5 leading-snug no-underline hover:text-text ${here ? 'font-semibold text-text' : 'text-text-2'}`}>{l.title}{done && <span className="sr-only"> (finished)</span>}</Link>
              : <span className="block py-1.5 leading-snug text-text-3">{l.title} (coming)</span>}
            {here && headings.length > 0 && (
              <ul className="mb-2 text-[0.93rem]">
                {headings.map((h) => <li key={h.id}><a href={`#${h.id}`} className="block py-1 leading-snug text-text-2 no-underline hover:text-text hover:underline">{h.text}</a></li>)}
              </ul>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function LessonRail(props: { moduleId: string; current: string; headings: Heading[] }) {
  const mod = courseIndex.find((m) => m.id === props.moduleId)!;
  const at = mod.lessons.findIndex((l) => l.id === props.current) + 1;
  return (
    <>
      <details className="no-print border-b border-line lg:hidden">
        <summary className="flex min-h-12 list-none items-center justify-between gap-3 px-4 sm:px-6 [&::-webkit-details-marker]:hidden">
          <span>{mod.title}, lesson {at} of {mod.lessons.length}</span><Icon name="down" />
        </summary>
        <div className="px-4 pt-1 pb-5 sm:px-6"><List {...props} /></div>
      </details>
      <nav aria-label="Lessons in this module" className="no-print sticky top-14 hidden max-h-[calc(100dvh-3.5rem)] overflow-y-auto py-8 pr-4 pl-6 lg:block">
        <Link href={moduleHref(mod)} className="mb-4 block font-display text-lg font-semibold no-underline hover:underline">{mod.title}</Link>
        <List {...props} />
      </nav>
    </>
  );
}
