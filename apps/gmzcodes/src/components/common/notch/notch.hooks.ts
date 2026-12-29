'use client';

import { useCallback, useLayoutEffect, useRef, useState } from 'react';

import { NOTCH_VIEWBOX_WIDTH } from './notch.constants';
import type { NotchBox, NotchMotion, NotchState } from './notch.types';
import { notchLean, prefersReducedMotion } from './notch.utils';

const initialNotch: NotchState = {
  x: 0,
  width: NOTCH_VIEWBOX_WIDTH,
  lean: 0,
  instant: true,
  raised: false,
  tracking: false,
};

/**
 * Drive one notch through appear, hide, move, and follow.
 *
 * `show` places the notch under the active item. The first show raises it.
 * Later shows lean toward the new item, then travel there. `hide` lowers it
 * in place. `follow` sticks it to a moving target without cancelling a raise.
 *
 * Callers measure `x` themselves. The nav uses the active link. The marquee
 * uses the active logo, then `follow` while a reveal is sliding that logo.
 *
 * @returns The current `notch` state plus `show`, `hide`, and `follow`.
 */
export function useNotch(): NotchMotion {
  const boxRef = useRef<NotchBox | null>(null);
  const raisedRef = useRef(false);
  const lastMove = useRef(0);
  const generation = useRef(0);
  const [notch, setNotch] = useState<NotchState>(initialNotch);

  const hide = useCallback(() => {
    // 1. Forget the last box and cancel any appear or move that is still queued.
    boxRef.current = null;
    generation.current += 1;

    // 2. A notch that never raised has nothing to animate out.
    if (!raisedRef.current) return;

    // 3. Lower in place. Reduced motion skips the path transition.
    raisedRef.current = false;
    setNotch((current) => ({
      ...current,
      lean: 0,
      instant: prefersReducedMotion(),
      raised: false,
      tracking: false,
    }));
  }, []);

  const show = useCallback((x: number, width = NOTCH_VIEWBOX_WIDTH) => {
    const prev = boxRef.current;
    const appearing = !raisedRef.current;

    // 1. Ignore a repeat measurement of the same raised box.
    if (!appearing && prev && prev.x === x && prev.width === width) return;

    // 2. Remember the destination before any animation starts. Follow can
    //    update this box while a reveal is moving the target.
    boxRef.current = { x, width };
    const now = performance.now();
    const rapid = prev != null && lastMove.current !== 0 && now - lastMove.current < 80;

    if (prev != null && prev.x !== x) lastMove.current = now;

    // 3. Lean only for a settled move. Appear, first placement, and rapid
    //    hops skip the lean so the notch does not wobble.
    const lean = appearing || prev == null || rapid ? 0 : notchLean(prev.x, x);
    const nextGeneration = ++generation.current;
    const instant = prefersReducedMotion();

    if (appearing) {
      // 4a. Reduced motion jumps straight to the raised pose.
      if (instant) {
        raisedRef.current = true;
        setNotch({
          x, width, lean: 0, instant: true, raised: true, tracking: false,
        });

        return;
      }

      // 4b. Park on the baseline at the destination with transitions off,
      //     then raise on the next frames so the path can animate open.
      setNotch({
        x, width, lean: 0, instant: true, raised: false, tracking: false,
      });
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          if (nextGeneration !== generation.current) return;

          const box = boxRef.current;

          raisedRef.current = true;
          setNotch({
            x: box?.x ?? x,
            width: box?.width ?? width,
            lean: 0,
            instant: false,
            raised: true,
            tracking: false,
          });
        });
      });

      return;
    }

    // 5. Tiny or rapid moves jump. There is no lean to play.
    if (lean === 0 || prev == null) {
      setNotch({
        x, width, lean: 0, instant: true, raised: true, tracking: false,
      });

      return;
    }

    // 6. Lean at the old x with transitions off, then travel to the new x
    //    and straighten. Use the latest box in case follow moved the target.
    setNotch({
      x: prev.x, width, lean, instant: true, raised: true, tracking: false,
    });
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (nextGeneration !== generation.current) return;

        const box = boxRef.current;

        setNotch({
          x: box?.x ?? x,
          width: box?.width ?? width,
          lean: 0,
          instant: false,
          raised: true,
          tracking: false,
        });
      });
    });
  }, []);

  const follow = useCallback((x: number, width = NOTCH_VIEWBOX_WIDTH) => {
    // 1. Keep the destination current so a queued raise or move lands on
    //    the latest target, not the x from the original show().
    boxRef.current = { x, width };
    setNotch((current) => {
      // 2. Before the raise, stay parked and snap x with the moving target.
      if (!current.raised) {
        if (current.x === x && current.width === width && current.instant) return current;

        return {
          ...current,
          x,
          width,
          lean: 0,
          instant: true,
          tracking: false,
        };
      }

      if (current.x === x && current.width === width && current.tracking && current.lean === 0) {
        return current;
      }

      // 3. After the raise, snap x and leave the path transition on so an
      //    in-flight raise can finish while the target is still sliding.
      return {
        ...current,
        x,
        width,
        lean: 0,
        instant: false,
        raised: true,
        tracking: true,
      };
    });
  }, []);

  useLayoutEffect(() => () => {
    // Drop queued frames if the owner unmounts mid-animation.
    generation.current += 1;
  }, []);

  return { notch, show, hide, follow };
}
