import type { Metadata } from 'next';
import { glossary } from '@content/glossary.ts';

export const metadata: Metadata = { title: 'Glossary', description: 'Every technical word in the course, explained in plain English.' };

export default function GlossaryPage() {
  const terms = Object.entries(glossary).map(([id, t]) => ({ id, ...t, full: 'full' in t ? t.full : undefined })).sort((a, b) => a.term.localeCompare(b.term, 'en', { sensitivity: 'base' }));
  const letters = [...new Set(terms.map((t) => t.term[0]!.toUpperCase()))];
  return (
    <div className="mx-auto max-w-[62rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">Glossary</h1>
      <p className="mt-3 mb-6 max-w-[62ch] text-lg text-text-2">{terms.length} words, explained without using a harder one.</p>
      <nav aria-label="Letters" className="mb-10 flex flex-wrap gap-1">{letters.map((l) => <a key={l} href={`#letter-${l}`} className="grid size-10 place-items-center rounded-sm border border-line font-mono no-underline hover:border-text-3">{l}</a>)}</nav>
      {letters.map((l) => (
        <section key={l} aria-labelledby={`letter-${l}`} className="mb-10 grid gap-x-8 border-t border-line pt-4 sm:grid-cols-[3rem_minmax(0,1fr)]">
          <h2 id={`letter-${l}`} className="text-2xl text-text-3">{l}</h2>
          <dl className="space-y-5">{terms.filter((t) => t.term[0]!.toUpperCase() === l).map((t) => <div key={t.id} id={t.id} className="-mx-3 rounded-sm px-3 py-1 target:bg-signal-soft"><dt className="font-semibold">{t.term}{t.full && <span className="font-normal text-text-3"> ({t.full})</span>}</dt><dd className="max-w-[62ch] text-text-2">{t.means}</dd></div>)}</dl>
        </section>
      ))}
    </div>
  );
}
