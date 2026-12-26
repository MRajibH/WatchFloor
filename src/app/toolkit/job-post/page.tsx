import type { Metadata } from 'next';
import { ToolPage } from '@/components/toolkit/tool-page';
import { JobPostTool } from '@/components/toolkit/job-post';

const title = 'Job-post reader';
const text = 'Paste a post. See what you must prove, what only helps, and which module teaches it.';
export const metadata: Metadata = { title, description: text };

export default function Page() {
  return <ToolPage title={title} text={text} width="56rem"><JobPostTool /></ToolPage>;
}
