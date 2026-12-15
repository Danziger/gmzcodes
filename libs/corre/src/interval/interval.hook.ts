import { type RefObject, useEffect, useRef } from 'react';

export type UseIntervalParams = Parameters<typeof useInterval>;
export type UseIntervalReturn = ReturnType<typeof useInterval>;

/**
 * Use setInterval with Hooks in a declarative way.
 */
export function useInterval(
  callback: () => void,
  delay: number | null,
  deps: React.DependencyList = [],
): RefObject<number | null> {
  const intervalRef = useRef<number | null>(null);
  const callbackRef = useRef(callback);

  useEffect(() => {
    callbackRef.current = callback;
  }, [callback]);

  useEffect(() => {
    if (typeof delay === 'number' && !Number.isNaN(delay)) {
      intervalRef.current = window.setInterval(() => callbackRef.current(), delay);

      return () => {
        window.clearInterval(intervalRef.current || 0);
        intervalRef.current = null;
      };
    }

    return undefined;
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- caller-supplied deps
  }, [delay, ...deps]);

  return intervalRef;
}
