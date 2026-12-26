import Link from 'next/link';
import { parts } from '@content/course.ts';
import { NightShift } from '@/components/home/night-shift';
import { Scene } from '@/components/scene/scene';
import { Icon } from '@/components/ui/icons';
import { courseIndex, readyLessons } from '@/lib/content';
import { jobReadyHours, totalHours, totalLessons } from '@/lib/progress/summary';

const hoursIn = (part: number) => courseIndex.filter((m) => m.part === part).reduce((n, m) => n + m.hours, 0);
const longest = Math.max(...parts.map((p) => hoursIn(p.number)));
const pieces = ['m02', 'm05', 'm10', 'm11', 'm12', 'm17'].map((id) => courseIndex.find((m) => m.id === id)!);

export default function Home() {
  return (
    <div className="mx-auto max-w-[84rem] px-4 sm:px-6">
      <div className="grid items-end gap-x-14 gap-y-6 pt-10 pb-9 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:pt-16 lg:pb-11">
        <h1 className="text-[2.5rem] leading-[1.03] font-bold sm:text-[3.6rem] lg:text-[4.3rem]"><span className="block">Learn to defend a company.</span> <span className="block">Start with one alert.</span></h1>
        <div>
          <p className="max-w-[46ch] text-lg leading-relaxed text-text-2">A complete cybersecurity course for people with no background. You work your first alert in lesson one, and you finish with a portfolio an employer can check.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link href="/learn/start-here/first-alert/" className="btn btn-go min-h-12 px-5 text-base">Start lesson one<Icon name="arrow" size={18} /></Link>
            <Link href="/course/" className="btn min-h-12 px-5 text-base">See the whole course</Link>
          </div>
        </div>
      </div>

      <NightShift />

      <section className="mt-24" aria-labelledby="route">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <h2 id="route" className="text-[2rem]">From the power button to a full investigation</h2>
            <p className="mt-4 max-w-[46ch] text-text-2">{totalLessons} lessons in seven parts. The job-ready path takes {jobReadyHours} hours of lessons and labs, plus about 65 hours of review and exam practice. At ten hours a week, that is around 40 weeks.</p>
            <p className="mt-3 max-w-[46ch] text-text-2">The course is still being written. {readyLessons.length} lessons are ready today, and the map shows which ones.</p>
          </div>
          <ol className="space-y-4">
            {parts.map((p) => (
              <li key={p.number} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4">
                <p><span className="font-display text-lg font-semibold">{p.title}</span> <span className="text-text-2 max-sm:block">{p.summary}</span></p>
                <p className="font-mono text-sm text-text-2">{hoursIn(p.number)} h</p>
                <div className="col-span-2 mt-1.5 h-1.5 rounded-full bg-ink-2" aria-hidden="true"><div className="h-full rounded-full bg-signal" style={{ width: `${(hoursIn(p.number) / longest) * 100}%` }} /></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-24 grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]" aria-labelledby="see">
        <div>
          <h2 id="see" className="text-[2rem]">See it, then do it</h2>
          <p className="mt-4 max-w-[46ch] text-text-2">Every lesson has an animated explainer that you step through at your own pace, a lab you work with your own hands, and questions that explain each wrong answer.</p>
          <p className="mt-3 max-w-[46ch] text-text-2">This one is from the lesson on DNS. Press Next.</p>
        </div>
        <Scene id="dns-lookup" />
      </section>

      <section className="mt-24" aria-labelledby="evidence">
        <div className="grid gap-x-14 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
          <div>
            <h2 id="evidence" className="text-[2rem]">Work you can show</h2>
            <p className="mt-4 max-w-[46ch] text-text-2">Each module ends with a piece of real work. By the end you have 18, and you can export them for your GitHub page.</p>
          </div>
          <ul className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
            {pieces.map((m) => <li key={m.id} className="border-t border-line-strong pt-3"><p className="font-display text-lg font-semibold">{m.portfolio.title}</p><p className="mt-1 text-text-2">{m.portfolio.brief}</p></li>)}
          </ul>
        </div>
      </section>

      <section className="mt-24 grid gap-x-14 gap-y-8 border-t border-line pt-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]" aria-labelledby="honest">
        <h2 id="honest" className="text-[2rem]">What this course cannot do</h2>
        <div className="max-w-[64ch] space-y-3 text-text-2">
          <p>It cannot promise you a job. Junior positions exist, and people compete for them. What it can do is give you the skills those jobs ask for and proof that you have them.</p>
          <p>It cannot replace years of experience, and its completion record is not an official certificate.</p>
          <p>It never asks you to attack a system you do not own. Attacks are practised only against pretend targets, and each one comes with its defence.</p>
          <p className="pt-2"><Link href="/about/" className="link">Read how the course is made and checked</Link></p>
        </div>
      </section>
      <p className="mt-14 font-mono text-sm text-text-3">{totalHours} hours in total, with all five specialist tracks.</p>
    </div>
  );
}
