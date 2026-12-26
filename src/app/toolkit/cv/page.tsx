import type { Metadata } from 'next';
import { ToolPage } from '@/components/toolkit/tool-page';
import { CvTool } from '@/components/toolkit/cv';

const title = 'CV builder';
const text = 'A clean one-page CV that puts evidence first.';
export const metadata: Metadata = { title, description: text };

export default function Page() {
  return <ToolPage title={title} text={text} width="72rem"><CvTool /></ToolPage>;
}
