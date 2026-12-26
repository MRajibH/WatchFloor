import Link from 'next/link';
import type { ReactNode } from 'react';
import { BrowserOnly } from '@/components/ui/browser-only';

export function ToolPage({ title, text, width, children }: { title: string; text: string; width: string; children: ReactNode }) {
  return (
    <div className="mx-auto px-4 py-10 sm:px-6 lg:py-14 print:max-w-none print:p-0" style={{ maxWidth: width }}>
      <div className="no-print"><Link href="/toolkit/" className="link">Job toolkit</Link><h1 className="mt-4 text-[2.1rem] sm:text-[2.6rem]">{title}</h1><p className="mt-2 mb-9 max-w-[60ch] text-lg text-text-2">{text}</p></div>
      <BrowserOnly fallback={<p className="min-h-96 text-text-2">Loading…</p>}>{children}</BrowserOnly>
    </div>
  );
}
