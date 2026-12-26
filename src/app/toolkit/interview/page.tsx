import type { Metadata } from 'next';
import { InterviewTool } from '@/components/toolkit/interview';
import { ToolPage } from '@/components/toolkit/tool-page';
import { readyLessons } from '@/lib/content';
import { lessonData } from '@/lib/content/server';

const title = 'Interview practice';
const text = 'Get a question, answer aloud against the clock, and compare your answer with a strong one.';
export const metadata: Metadata = { title, description: text };

export default function Page() {
  const items = readyLessons.map((l) => ({ id: l.id, module: l.module.title, lesson: l.title, ...lessonData[l.id]!.interview }));
  return <ToolPage title={title} text={text} width="62rem"><InterviewTool items={items} /></ToolPage>;
}
