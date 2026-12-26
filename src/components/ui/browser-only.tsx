'use client';

import { type ReactNode, Suspense, use } from 'react';
import { browser } from 'react-dom';

function Gate({ children }: { children: ReactNode }) {
  use(browser('This part shows progress that is stored in the browser.'));
  return children;
}

/** For views that make no sense without saved progress. The built page shows `fallback`. */
export function BrowserOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  return (
    <Suspense fallback={fallback}>
      <Gate>{children}</Gate>
    </Suspense>
  );
}
