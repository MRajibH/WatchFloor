import type { Metadata } from 'next';
import Link from 'next/link';
import { readyLessons } from '@/lib/content';
import { totalLessons } from '@/lib/progress/summary';
import { site } from '@/lib/site';

export const metadata: Metadata = { title: 'About and limits', description: 'How the course is made, what it can do for you, and what it cannot.' };

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[62rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">About {site.name}</h1>
      <div className="lesson-body mt-6">
        <p>{site.name} teaches cybersecurity from zero, through one story: you join a small shipping company as a trainee and learn to protect it. {readyLessons.length} of {totalLessons} lessons are ready.</p>
        <h2 id="limits">What it cannot do</h2>
        <ul>
          <li>It cannot promise a job. It gives you skills, and work you can show.</li>
          <li>It is not an official certificate. The completion record says what you finished, and nothing more.</li>
          <li>It cannot replace practice with real tools and real people. Use it together with a home lab and a community.</li>
          <li>It is not legal advice. Laws differ, so check those of your own country.</li>
        </ul>
        <h2 id="made">How it is made and checked</h2>
        <ul>
          <li>The lessons were written with the help of AI and then checked by automatic tests. If you find a mistake, please report it to whoever runs this copy of the course.</li>
          <li>Every Python sample, KQL query, and lab command is run by a test before the site is built. Every lab is proven to be solvable from its own hints.</li>
          <li>Facts that can go out of date have a source and a date. They are listed under <Link href="/sources/">Facts and dates</Link>.</li>
          <li>The company, its people, and its addresses are invented. The addresses come from ranges reserved for examples.</li>
        </ul>
        <h2 id="attacks">About attacks</h2>
        <p>You will learn how attacks work, because nobody can defend against something they do not understand. All targets are pretend systems in your browser or machines you own. Each attack comes with how to notice it and how to fix the cause. Attack labs open only after the lesson on <Link href="/learn/start-here/permission/">permission and the law</Link>.</p>
        <h2 id="privacy">Your data</h2>
        <p>There are no accounts, no adverts, and no tracking. Your progress, notes, and texts are stored in this browser and are never sent anywhere. If you clear the browser data, they are gone, so save a backup in the settings from time to time.</p>
        <p>Exam names such as Security+ belong to their owners. This course is not connected with them, and it contains no real exam questions.</p>
      </div>
    </div>
  );
}
