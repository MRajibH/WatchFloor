'use client';

import Link from 'next/link';
import { type ReactNode, useRef, useState } from 'react';
import { glossary } from '@content/glossary.ts';
import { Dialog } from '@/components/ui/dialog';
import { Icon } from '@/components/ui/icons';
import { allLessons, lessonHref, moduleLabel } from '@/lib/content';
import { asset } from '@/lib/site';

type Hit = { url: string; title: string; excerpt: ReactNode };
type Pagefind = {
  search(text: string): Promise<{ results: { data(): Promise<{ url: string; meta: { title?: string }; excerpt: string }> }[] }>;
};

let engine: Promise<Pagefind | null> | undefined;
/** The full-text index is made after the build, so it does not exist while developing. */
const loadEngine = () =>
  (engine ??= import(/* turbopackIgnore: true */ new URL(asset('/pagefind/pagefind.js'), location.origin).href).catch(() => null) as Promise<Pagefind | null>);

/** Pagefind marks matches with <mark>. Read them as text, so no HTML from the index is ever inserted. */
function readExcerpt(html: string): ReactNode {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  return [...doc.body.childNodes].map((node, i) =>
    node.nodeName === 'MARK' ? <mark key={i} className="bg-signal-soft text-text">{node.textContent}</mark> : node.textContent);
}

const words = (text: string) => text.toLowerCase().split(/\s+/).filter(Boolean);

export default function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [text, setText] = useState('');
  const [hits, setHits] = useState<Hit[]>([]);
  const latest = useRef(0);

  const change = async (value: string) => {
    setText(value);
    const turn = ++latest.current;
    if (value.trim().length < 2) return setHits([]);
    const pagefind = await loadEngine();
    if (!pagefind) return;
    const found = await pagefind.search(value);
    const data = await Promise.all(found.results.slice(0, 6).map((r) => r.data()));
    if (turn === latest.current) setHits(data.map((d) => ({ url: d.url, title: d.meta.title ?? d.url, excerpt: readExcerpt(d.excerpt) })));
  };

  const want = words(text);
  const has = (s: string) => want.every((w) => s.toLowerCase().includes(w));
  const lessons = want.length ? allLessons.filter((l) => l.ready && has(`${l.title} ${l.module.title}`)).slice(0, 5) : [];
  const terms = want.length ? Object.entries(glossary).filter(([, t]) => has(`${t.term} ${'full' in t ? t.full : ''}`)).slice(0, 3) : [];
  const nothing = want.length > 0 && text.trim().length > 1 && !lessons.length && !terms.length && !hits.length;
  const row = 'block rounded-sm px-3 py-2 no-underline hover:bg-ink-2 focus-visible:bg-ink-2';

  return (
    <Dialog open={open} onClose={onClose} title="Search the course" wide hideTitle>
      <div className="sticky top-0 flex items-center gap-3 border-b border-line bg-ink-1 px-4 py-3">
        <Icon name="search" className="text-text-3" />
        <input
          autoFocus type="search" value={text} onChange={(e) => void change(e.target.value)}
          aria-label="Search the course" placeholder="Search lessons and terms"
          className="min-w-0 flex-1 bg-transparent py-1 text-lg outline-none placeholder:text-text-3"
        />
        <button type="button" className="btn btn-quiet btn-icon" onClick={onClose} aria-label="Close search"><Icon name="close" /></button>
      </div>
      <div className="space-y-4 p-3" aria-live="polite">
        {!want.length && <p className="px-3 py-4 text-text-2">Try a topic such as DNS, a term such as phishing, or a port number.</p>}
        {lessons.length > 0 && (
          <section><h2 className="px-3 pb-1 font-sans text-sm font-medium text-text-3">Lessons</h2>
            {lessons.map((l) => (
              <Link key={l.id} href={lessonHref(l)} onClick={onClose} className={row}>
                <span className="font-medium">{l.title}</span> <span className="text-text-3">{moduleLabel(l.module)}, {l.module.title}</span>
              </Link>))}
          </section>)}
        {terms.length > 0 && (
          <section><h2 className="px-3 pb-1 font-sans text-sm font-medium text-text-3">Glossary</h2>
            {terms.map(([id, t]) => (
              <Link key={id} href={`/glossary/#${id}`} onClick={onClose} className={row}>
                <span className="font-medium">{t.term}</span> <span className="text-text-2">{t.means}</span>
              </Link>))}
          </section>)}
        {hits.length > 0 && (
          <section><h2 className="px-3 pb-1 font-sans text-sm font-medium text-text-3">In the text</h2>
            {hits.map((h) => (
              <a key={h.url} href={h.url} className={row}>
                <span className="font-medium">{h.title}</span><span className="block text-[0.95rem] text-text-2">{h.excerpt}</span>
              </a>))}
          </section>)}
        {nothing && <p className="px-3 py-4 text-text-2">Nothing found for “{text}”. Check the spelling or try one word.</p>}
      </div>
    </Dialog>
  );
}
