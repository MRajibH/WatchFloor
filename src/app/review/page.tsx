import type { Metadata } from 'next';
import { Review } from '@/components/review/review';
import { BrowserOnly } from '@/components/ui/browser-only';

export const metadata: Metadata = { title: 'Daily review', description: 'Ten minutes a day. Cards come back just before you would forget them.' };

export default function ReviewPage() {
  return (
    <div className="mx-auto max-w-[46rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.6rem]">Daily review</h1>
      <p className="mt-2 mb-8 max-w-[58ch] text-lg text-text-2">Say the answer to yourself before you look. Be honest with the buttons, because they decide when a card returns.</p>
      <BrowserOnly fallback={<div className="panel min-h-80 px-6 py-8 text-text-2">Loading your cards…</div>}><Review /></BrowserOnly>
    </div>
  );
}
