import type { Metadata } from 'next';
import { ToolPage } from '@/components/toolkit/tool-page';
import { SkillsTool } from '@/components/toolkit/skills';

const title = 'Skills record';
const text = 'See how close you are to each job role, and print what you have finished.';
export const metadata: Metadata = { title, description: text };

export default function Page() {
  return <ToolPage title={title} text={text} width="56rem"><SkillsTool /></ToolPage>;
}
