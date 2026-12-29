'use client';

import { GenericList, type GenericListItemKey } from '@gmzcodes/ui';
import { clsx } from 'clsx';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Mark } from './components/mark/mark.component';
import { marqueeDevMode, marqueeRevealMs } from './marquee.constants';
import {
  MarqueeHoverContext,
  MarqueeSizerContext,
  useMarqueeSizerState,
} from './marquee.hooks';
import styles from './marquee.module.scss';
import type {
  MarqueeActive,
  MarqueeHover,
  MarqueeItem,
  MarqueeItemAdditionalProps,
  MarqueeProps,
} from './marquee.types';
import {
  itemCenterX,
  marqueeCounterpart,
  marqueeJumpShift,
  marqueeLoopWidth,
  marqueeRevealDelta,
  marqueeTranslateX,
  marqueeUsesNativeScroll,
} from './marquee.utils';

import { Notch } from '@/components/common/notch/notch.component';
import { NOTCH_VIEWBOX_WIDTH } from '@/components/common/notch/notch.constants';
import type { NotchState } from '@/components/common/notch/notch.types';
import { prefersReducedMotion } from '@/components/common/notch/notch.utils';
import { useOverlay } from '@/components/common/overlay/overlay.hooks';

const mainItemProps: MarqueeItemAdditionalProps = { clone: false };
const cloneItemProps: MarqueeItemAdditionalProps = { clone: true };

function cloneItemKey<T>(itemKey: GenericListItemKey<T>): GenericListItemKey<T> {
  return (item, index) => `clone-${ itemKey(item, index) }`;
}

export function MarqueeRoot<T>({
  data,
  itemComponent,
  itemKey,
  className,
  ...rootProps
}: MarqueeProps<T>) {
  const sizer = useMarqueeSizerState();
  const overlay = useOverlay();
  const rootRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const notchRaisedRef = useRef(false);
  const notchGen = useRef(0);
  const [sizing, setSizing] = useState(false);
  const [shift, setShift] = useState(0);
  const [active, setActive] = useState<MarqueeActive | null>(null);
  const [notch, setNotch] = useState<NotchState>({
    x: 0,
    width: NOTCH_VIEWBOX_WIDTH,
    lean: 0,
    instant: true,
    raised: false,
  });

  const measure = useCallback((node: HTMLElement) => {
    const root = rootRef.current;

    return root ? itemCenterX(root, node) : 0;
  }, []);

  const activate = useCallback((item: MarqueeItem, node: HTMLElement) => {
    setActive((current) => {
      if (current?.pinned && current.node !== node) return current;

      return {
        item,
        node,
        x: measure(node),
        pinned: current?.pinned === true && current.node === node,
      };
    });
  }, [measure]);

  const deactivate = useCallback((node: HTMLElement) => {
    setActive((current) => {
      if (!current || current.pinned || current.node !== node) return current;

      return null;
    });
  }, []);

  const pin = useCallback((item: MarqueeItem, node: HTMLElement) => {
    setActive((current) => {
      if (current?.pinned && current.node === node) return null;

      return {
        item,
        node,
        x: measure(node),
        pinned: true,
      };
    });
  }, [measure]);

  const reveal = useCallback((node: HTMLElement) => {
    const viewport = viewportRef.current;

    if (!viewport) return;

    const track = viewport.querySelector('[class*="track"]');
    const shiftNode = viewport.querySelector('[class*="shift"]');
    let target = node;
    let wrap = 0;
    const visualShift = shiftNode instanceof HTMLElement ? marqueeTranslateX(shiftNode) : 0;

    if (
      track instanceof HTMLElement
      && shiftNode instanceof HTMLElement
      && !marqueeUsesNativeScroll(viewport)
    ) {
      const view = viewport.getBoundingClientRect();
      const trackBox = track.getBoundingClientRect();
      const previewDelta = marqueeRevealDelta(viewport, target);
      const loopW = marqueeLoopWidth(track);

      if (trackBox.right + Math.min(previewDelta, 0) < view.right + view.width) {
        wrap = loopW;
      } else if (trackBox.left + Math.max(previewDelta, 0) > view.left) {
        wrap = -loopW;
      }

      if (wrap !== 0) {
        marqueeJumpShift(shiftNode, visualShift + wrap);
        target = marqueeCounterpart(target) ?? target;
        setActive((current) => {
          if (!current) return current;

          return {
            ...current,
            node: target,
            x: measure(target),
          };
        });
      }
    }

    const requestedDelta = marqueeRevealDelta(viewport, target);
    const view = viewport.getBoundingClientRect();
    const trackBox = track instanceof HTMLElement ? track.getBoundingClientRect() : null;
    const maxDelta = trackBox ? view.left - trackBox.left : requestedDelta;
    const minDelta = trackBox ? view.right - trackBox.right : requestedDelta;
    const delta = Math.min(maxDelta, Math.max(minDelta, requestedDelta));

    if (Math.abs(delta) < 0.5 && wrap === 0) return;

    if (marqueeUsesNativeScroll(viewport)) {
      viewport.scrollTo({
        left: viewport.scrollLeft - delta,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });

      return;
    }

    setShift(visualShift + wrap + delta);
  }, [measure]);

  const hover = useMemo<MarqueeHover>(() => ({
    activeNode: active?.node ?? null,
    activate,
    deactivate,
    pin,
    reveal,
  }), [active?.node, activate, deactivate, pin, reveal]);

  useEffect(() => {
    if (!active?.pinned) return undefined;

    const onPointerDown = (event: PointerEvent) => {
      const root = rootRef.current;

      if (root && event.target instanceof Node && root.contains(event.target)) return;

      setActive(null);
    };

    document.addEventListener('pointerdown', onPointerDown);

    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [active?.pinned]);

  useLayoutEffect(() => {
    if (!active) {
      notchGen.current += 1;

      if (!notchRaisedRef.current) return undefined;

      notchRaisedRef.current = false;
      setNotch((current) => ({
        ...current,
        lean: 0,
        instant: prefersReducedMotion(),
        raised: false,
      }));

      return undefined;
    }

    const update = () => {
      const centerX = measure(active.node);
      const nextX = centerX - NOTCH_VIEWBOX_WIDTH / 2;
      const appearing = !notchRaisedRef.current;
      const generation = ++notchGen.current;
      const instant = prefersReducedMotion();

      setActive((current) => {
        if (!current) return current;

        return centerX === current.x ? current : { ...current, x: centerX };
      });

      if (appearing) {
        if (instant) {
          notchRaisedRef.current = true;
          setNotch({
            x: nextX,
            width: NOTCH_VIEWBOX_WIDTH,
            lean: 0,
            instant: true,
            raised: true,
          });

          return;
        }

        setNotch({
          x: nextX,
          width: NOTCH_VIEWBOX_WIDTH,
          lean: 0,
          instant: true,
          raised: false,
        });
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            if (generation !== notchGen.current) return;

            notchRaisedRef.current = true;
            setNotch({
              x: nextX,
              width: NOTCH_VIEWBOX_WIDTH,
              lean: 0,
              instant: false,
              raised: true,
            });
          });
        });

        return;
      }

      setNotch((current) => {
        if (current.x === nextX && current.raised) return current;

        return {
          x: nextX,
          width: NOTCH_VIEWBOX_WIDTH,
          lean: 0,
          instant: false,
          raised: true,
        };
      });
    };

    update();
    window.addEventListener('resize', update);

    return () => {
      notchGen.current += 1;
      window.removeEventListener('resize', update);
    };
  }, [active, measure]);

  useLayoutEffect(() => {
    if (!active) return undefined;

    const viewport = viewportRef.current;
    const followUntil = performance.now() + (prefersReducedMotion() ? 0 : marqueeRevealMs);
    let frame = 0;

    const track = () => {
      const centerX = measure(active.node);
      const nextX = centerX - NOTCH_VIEWBOX_WIDTH / 2;

      setNotch((current) => {
        if (!current.raised || (current.x === nextX && current.instant)) return current;

        return {
          x: nextX,
          width: NOTCH_VIEWBOX_WIDTH,
          lean: 0,
          instant: true,
          raised: true,
        };
      });
    };

    const follow = () => {
      track();
      if (performance.now() < followUntil) frame = requestAnimationFrame(follow);
    };

    frame = requestAnimationFrame(follow);
    viewport?.addEventListener('scroll', track);

    return () => {
      cancelAnimationFrame(frame);
      viewport?.removeEventListener('scroll', track);
    };
  }, [active, measure, shift]);

  return (
    <MarqueeSizerContext.Provider value={sizer}>
      <MarqueeHoverContext.Provider value={hover}>
        <div
          {...rootProps}
          ref={rootRef}
          className={clsx(styles.root, {
            [styles.sizing]: sizing,
            [styles.paused]: overlay.open,
            [styles.pinned]: active?.pinned === true,
            [styles.active]: active != null,
          }, className)}
        >
          <div ref={viewportRef} className={styles.viewport}>
            <div className={styles.captionBand}>
              <Notch notch={notch} />
            </div>
            <div
              className={styles.logoBand}
              onPointerEnter={() => setSizing(true)}
              onPointerLeave={() => setSizing(false)}
            >
              { marqueeDevMode && (
                <div className={styles.guides} aria-hidden="true">
                  <span className={clsx(styles.guide, styles.guideTopFar)} />
                  <span className={clsx(styles.guide, styles.guideTop)} />
                  <span className={clsx(styles.guide, styles.guideCenter)} />
                  <span className={clsx(styles.guide, styles.guideBottom)} />
                  <span className={clsx(styles.guide, styles.guideBottomFar)} />
                </div>
              )}
              <div
                className={styles.shift}
                style={{ transform: `translateX(${ shift }px)` }}
              >
                <div className={styles.track}>
                  <GenericList
                    className={styles.list}
                    data={data}
                    itemComponent={itemComponent}
                    itemKey={itemKey}
                    additionalProps={mainItemProps}
                  />
                  <GenericList
                    className={clsx(styles.list, styles.listClone)}
                    aria-hidden="true"
                    data={data}
                    itemComponent={itemComponent}
                    itemKey={cloneItemKey(itemKey)}
                    additionalProps={cloneItemProps}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </MarqueeHoverContext.Provider>
    </MarqueeSizerContext.Provider>
  );
}

export const Marquee = {
  Root: MarqueeRoot,
  Mark,
};
