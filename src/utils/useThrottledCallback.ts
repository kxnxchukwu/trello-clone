import { useEffect, useMemo, useRef } from "react";
import { throttle } from "throttle-debounce-ts";

/**
 * Returns a throttled version of `callback` that stays the same across
 * renders, so the throttle actually limits calls. It always runs the latest
 * `callback`, so it never sees stale state.
 */
export const useThrottledCallback = <Args extends unknown[]>(
  delay: number,
  callback: (...args: Args) => void
) => {
  const callbackRef = useRef(callback);
  useEffect(() => {
    callbackRef.current = callback;
  });

  return useMemo(
    () => throttle(delay, (...args: Args) => callbackRef.current(...args)),
    [delay]
  );
};
