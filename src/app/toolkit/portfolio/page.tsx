import type { Metadata } from 'next';
import { ToolPage } from '@/components/toolkit/tool-page';
import { PortfolioTool } from '@/components/toolkit/portfolio';

const title = 'Portfolio';
const text = 'Write each module’s piece here, and download everything as files for GitHub.';
export const metadata: Metadata = { title, description: text };

export default function Page() {
  return <ToolPage title={title} text={text} width="56rem"><PortfolioTool /></ToolPage>;
}
