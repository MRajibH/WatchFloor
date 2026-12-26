import Link from 'next/link';
import { site } from '@/lib/site';

const links = [
  ['/security-plus/', 'Security+ readiness'],
  ['/sources/', 'Facts and dates'],
  ['/about/', 'About and limits'],
] as const;

export function Footer() {
  return (
    <footer className="no-print mt-20 border-t border-line">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-baseline justify-between gap-x-8 gap-y-3 px-4 py-8 text-text-2 sm:px-6">
        <p>{site.name} has no accounts, ads, or tracking. Your progress stays in this browser.</p>
        <nav aria-label="More" className="flex flex-wrap gap-x-6 gap-y-2">
          {links.map(([href, label]) => <Link key={href} href={href} className="underline decoration-line-strong underline-offset-4 hover:text-text">{label}</Link>)}
        </nav>
      </div>
    </footer>
  );
}
