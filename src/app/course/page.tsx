import type { Metadata } from 'next';
import { parts } from '@content/course.ts';
import { CourseMap } from '@/components/map/course-map';
import { Dashboard } from '@/components/map/dashboard';
import { ModuleList } from '@/components/map/module-list';

export const metadata: Metadata = { title: 'Course map', description: 'All modules as the network of one company. Each module you finish brings part of it under protection.' };

export default function CoursePage() {
  return (
    <div className="mx-auto max-w-[84rem] px-4 py-10 sm:px-6 lg:py-14">
      <h1 className="text-[2.1rem] sm:text-[2.9rem]">Protect Lanternfish, one part at a time</h1>
      <p className="mt-3 mb-8 max-w-[64ch] text-lg text-text-2">This map is the course and the company at once. Follow the line. When you finish a module, that part of the company is protected.</p>
      <Dashboard />
      <div className="mt-10"><CourseMap /></div>
      <h2 className="mt-20 mb-2 text-[2rem]">Every lesson</h2>
      <p className="mb-8 max-w-[62ch] text-text-2">Lessons marked as coming are planned and not written yet.</p>
      <div className="space-y-12">{parts.map((p) => <ModuleList key={p.number} part={p} />)}</div>
    </div>
  );
}
