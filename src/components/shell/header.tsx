'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Dialog } from '@/components/ui/dialog';
import { Icon, Mark } from '@/components/ui/icons';
import { dueCards } from '@/lib/progress/due';
import { useProgress } from '@/lib/progress/store';
import { site } from '@/lib/site';
import { useNow } from '@/lib/use-now';

const SearchDialog = dynamic(() => import('./search-dialog'));
const SettingsDialog = dynamic(() => import('./settings-dialog'));

const links = [
  { href: '/course/', label: 'Course', also: '/learn/' },
  { href: '/labs/', label: 'Labs' },
  { href: '/review/', label: 'Review' },
  { href: '/toolkit/', label: 'Job toolkit' },
  { href: '/glossary/', label: 'Glossary' },
];

function DueCount() {
  const now = useNow();
  const cards = useProgress((s) => s.cards);
  const count = now ? dueCards(cards, now).length : 0;
  if (!count) return null;
  return <span className="rounded-sm bg-signal-fill px-1.5 font-mono text-xs leading-5 font-medium text-on-signal">{count}<span className="sr-only"> cards due</span></span>;
}

export function Header() {
  const path = usePathname();
  const [open, setOpen] = useState<'search' | 'settings' | 'menu' | null>(null);
  const close = () => setOpen(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement | null)?.closest?.('input, textarea, select, [contenteditable], [data-keys]');
      if ((e.key === '/' && !typing) || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        setOpen('search');
      }
    };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const isHere = (l: (typeof links)[number]) => path.startsWith(l.href) || Boolean(l.also && path.startsWith(l.also));

  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-ink-0">
      <div className="mx-auto flex h-14 max-w-[84rem] items-center gap-2 px-4 sm:px-6">
        <Link href="/" className="mr-3 flex items-center gap-2.5 no-underline">
          <Mark />
          <span className="font-display text-[1.1rem] font-semibold [font-stretch:118%]">{site.name}</span>
        </Link>
        <nav aria-label="Main" className="hidden h-full items-stretch gap-1 lg:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isHere(l) ? 'page' : undefined}
              className={`flex items-center gap-2 border-y-2 border-t-transparent px-3 no-underline ${isHere(l) ? 'border-b-signal text-text' : 'border-b-transparent text-text-2 hover:text-text'}`}>
              {l.label}{l.href === '/review/' && <DueCount />}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <button type="button" className="btn btn-quiet btn-icon" onClick={() => setOpen('search')} aria-label="Search the course">
            <Icon name="search" /><kbd className="hidden rounded-sm border border-line-strong px-1.5 text-xs text-text-2 lg:inline">/</kbd>
          </button>
          <button type="button" className="btn btn-quiet btn-icon" onClick={() => setOpen('settings')} aria-label="Settings"><Icon name="gear" /></button>
          <button type="button" className="btn btn-quiet btn-icon lg:hidden" onClick={() => setOpen('menu')} aria-label="Menu"><Icon name="menu" /></button>
        </div>
      </div>
      <Dialog open={open === 'menu'} onClose={close} title="Menu">
        <nav aria-label="Menu" className="p-2">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={close} aria-current={isHere(l) ? 'page' : undefined}
              className="flex min-h-12 items-center justify-between rounded-sm px-4 text-lg no-underline hover:bg-ink-2">
              {l.label}{l.href === '/review/' && <DueCount />}
            </Link>
          ))}
        </nav>
      </Dialog>
      {open === 'search' && <SearchDialog open onClose={close} />}
      {open === 'settings' && <SettingsDialog open onClose={close} />}
    </header>
  );
}
