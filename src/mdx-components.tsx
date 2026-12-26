import type { MDXComponents } from 'mdx/types';
import { LabPanel } from '@/components/labs/lab';
import { Callout, Fact, LessonLink, Moment, Predict, TableScroll } from '@/components/lesson/blocks';
import { CheckTheAI } from '@/components/lesson/check-ai';
import { CodeBlock } from '@/components/lesson/code-block';
import { Pledge } from '@/components/lesson/pledge';
import { Term } from '@/components/lesson/term';
import { Scene } from '@/components/scene/scene';
import { labMeta } from '@/lib/content/server';

function Lab({ id }: { id: string }) {
  return <LabPanel meta={labMeta[id]!} />;
}

/** Everything a lesson file can use without importing it. */
const components: MDXComponents = { a: LessonLink, pre: CodeBlock, table: TableScroll, Callout, CheckTheAI, Fact, Lab, Moment, Pledge, Predict, Scene, Term };

export function useMDXComponents(): MDXComponents {
  return components;
}
