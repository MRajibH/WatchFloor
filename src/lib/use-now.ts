import { useSyncExternalStore } from 'react';

/** The current time as something React can watch. It is 0 while the page is being built. */
let current = 0;
let timer: ReturnType<typeof setInterval> | undefined;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  timer ??= setInterval(() => {
    current = Date.now();
    for (const l of listeners) l();
  }, 20_000);
  return () => {
    listeners.delete(listener);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = undefined;
      current = 0;
    }
  };
}

export const useNow = (): number =>
  useSyncExternalStore(subscribe, () => (current ||= Date.now()), () => 0);
