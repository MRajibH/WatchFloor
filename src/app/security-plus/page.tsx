import type { Metadata } from 'next';
import { facts } from '@content/facts.ts';
import { secplusDomains } from '@content/secplus.ts';
import { Fact } from '@/components/lesson/blocks';
import { SecplusView } from '@/components/map/secplus';

export const metadata: Metadata = { title: 'Security+ readiness', description: `Which parts of Security+ ${facts['secplus.code'].value} you have covered so far.` };

export default function SecplusPage() {
  return (
    <div className="mx-auto max-w-[62rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">Security+ readiness</h1>
      <div className="mt-3 mb-10 max-w-[64ch] space-y-3 text-lg text-text-2">
        <p>This view matches your finished lessons with the objectives of <Fact id="secplus.code" />, the current exam. It has up to <Fact id="secplus.questions" /> questions in <Fact id="secplus.minutes" />, and the passing score is <Fact id="secplus.pass" />.</p>
        <p className="text-base">Finishing the lessons listed here is a start, and not yet enough to pass. Take full practice exams before you book. This course contains no real exam questions.</p>
      </div>
      <SecplusView domains={secplusDomains} />
    </div>
  );
}
