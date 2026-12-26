'use client';

import { LazyMotion, MotionConfig } from 'motion/react';
import type { ReactNode } from 'react';
import { useProgress } from '@/lib/progress/store';

const load = () => import('./features').then((m) => m.default);

/** Animation follows the learner's own choice first, then the device setting. */
export function MotionRoot({ children, speed = 1 }: { children: ReactNode; speed?: number }) {
  const motion = useProgress((s) => s.settings.motion);
  return (
    <MotionConfig reducedMotion={motion === 'system' ? 'user' : motion === 'reduced' ? 'always' : 'never'} transition={{ duration: 0.55 / speed, ease: [0.2, 0.8, 0.2, 1] }}>
      <LazyMotion features={load} strict>{children}</LazyMotion>
    </MotionConfig>
  );
}
