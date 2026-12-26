import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';
import { type FactId, facts } from '@content/facts.ts';
import { Icon, type IconName } from '@/components/ui/icons';

/** A dated fact. Its source and check date are on the facts page. */
export function Fact({ id }: { id: FactId }) {
  const fact = facts[id];
  return <Link href={`/sources/#${id}`} title={`${fact.source}, checked ${fact.checked}`} className="font-medium text-text no-underline decoration-line-strong underline-offset-4 hover:underline">{fact.value}</Link>;
}

const kinds: Record<string, { icon: IconName; label: string; tone: string }> = {
  job: { icon: 'briefcase', label: 'On the job', tone: 'text-friendly' },
  careful: { icon: 'alert', label: 'Careful', tone: 'text-hostile' },
  law: { icon: 'shield', label: 'Stay legal', tone: 'text-hostile' },
  tip: { icon: 'hint', label: 'Tip', tone: 'text-signal' },
};

export function Callout({ kind, title, children }: { kind: keyof typeof kinds; title?: string; children: ReactNode }) {
  const k = kinds[kind]!;
  return (
    <aside className="callout panel max-w-[68ch] px-5 py-4 [&>*+*]:mt-3">
      <p className={`flex items-center gap-2 font-semibold ${k.tone}`}><Icon name={k.icon} size={18} />{title ?? k.label}</p>
      {children}
    </aside>
  );
}

/** The short work story that opens a lesson. */
export function Moment({ children }: { children: ReactNode }) {
  return <div className="max-w-[60ch] font-display text-[1.3rem] leading-snug text-text-2 [font-stretch:100%] [&>p+p]:mt-3 [&_strong]:text-text">{children}</div>;
}

/** Asks for a guess before showing the answer. Guessing first makes the answer stick. */
export function Predict({ ask, children }: { ask: string; children: ReactNode }) {
  return (
    <details className="panel group max-w-[68ch] open:bg-ink-1">
      <summary className="flex list-none items-start gap-3 px-5 py-4 marker:hidden [&::-webkit-details-marker]:hidden">
        <Icon name="hint" className="mt-0.5 text-signal" />
        <span className="flex-1"><span className="font-semibold">Guess first. </span>{ask}</span>
        <Icon name="down" className="mt-0.5 text-text-3 transition-transform group-open:rotate-180" />
      </summary>
      <div className="border-t border-line px-5 py-4 [&>p+p]:mt-3">{children}</div>
    </details>
  );
}

export function TableScroll(props: ComponentProps<'table'>) {
  return <div className="table-scroll" role="region" aria-label="Table" tabIndex={0}><table {...props} /></div>;
}

export function LessonLink({ href = '', children, ...rest }: ComponentProps<'a'>) {
  if (href.startsWith('/')) return <Link href={href}>{children}</Link>;
  if (href.startsWith('#')) return <a href={href} {...rest}>{children}</a>;
  return <a href={href} target="_blank" rel="noreferrer" {...rest}>{children}<Icon name="external" size={14} className="mb-0.5 ml-1 inline" /><span className="sr-only"> (opens a new tab)</span></a>;
}
