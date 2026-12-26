import type { Metadata } from 'next';
import { ToolPage } from '@/components/toolkit/tool-page';
import { PlannerTool } from '@/components/toolkit/planner';

const title = 'Study planner';
const text = 'Choose a start date and your weekly hours. See when you finish, and put the dates into your calendar.';
export const metadata: Metadata = { title, description: text };

export default function Page() {
  return <ToolPage title={title} text={text} width="56rem"><PlannerTool /></ToolPage>;
}
