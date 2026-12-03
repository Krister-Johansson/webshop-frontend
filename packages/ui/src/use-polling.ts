import { useEffect } from 'react';

type Pollable = {
  startPolling: (intervalMs: number) => void;
  stopPolling: () => void;
};

/**
 * Polls a query while `intervalMs` is above 0 and stops when it drops to 0. Pass the result of
 * `orderPollInterval` or `ordersPollInterval`, so a page stops asking once the order settles.
 */
export function usePolling(query: Pollable, intervalMs: number) {
  const { startPolling, stopPolling } = query;
  useEffect(() => {
    if (intervalMs > 0) startPolling(intervalMs);
    else stopPolling();
    return () => stopPolling();
  }, [intervalMs, startPolling, stopPolling]);
}
