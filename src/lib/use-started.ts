import { useSyncExternalStore } from 'react';

const never = () => () => {};

/**
 * False in the finished HTML, true as soon as React has taken over the page.
 * Fields stay closed until then. What someone typed earlier would stay on the
 * screen, but it would never reach the saved progress.
 */
export const useStarted = (): boolean => useSyncExternalStore(never, () => true, () => false);
