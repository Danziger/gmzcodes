'use client';

import { GenericList, type GenericListItemKey } from '@gmzcodes/ui';
import { clsx } from 'clsx';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Mark } from './components/mark/mark.component';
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
import { itemCenterX } from './marquee.utils';
import { marqueeDevMode } from './marquee.constants';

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
  const notchRaisedRef = useRef(false);
  const notchGen = useRef(0);
  const [sizing, setSizing] = useState(false);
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

  const hover = useMemo<MarqueeHover>(() => ({
    activeNode: active?.node ?? null,
    activate,
    deactivate,
    pin,
  }), [active?.node, activate, deactivate, pin]);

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

  return (
    <MarqueeSizerContext.Provider value={sizer}>
      <MarqueeHoverContext.Provider value={hover}>
        <div
          {...rootProps}
          ref={rootRef}
          className={clsx(styles.root, { [styles.sizing]: sizing, [styles.paused]: overlay.open }, className)}
          onPointerEnter={() => setSizing(true)}
          onPointerLeave={() => setSizing(false)}
        >
          <div className={styles.viewport}>
            <div className={styles.captionBand}>
              <Notch notch={notch} />
            </div>
            <div className={styles.logoBand}>
              { marqueeDevMode && (
                <div className={styles.guides} aria-hidden="true">
                  <span className={clsx(styles.guide, styles.guideTopFar)} />
                  <span className={clsx(styles.guide, styles.guideTop)} />
                  <span className={clsx(styles.guide, styles.guideCenter)} />
                  <span className={clsx(styles.guide, styles.guideBottom)} />
                  <span className={clsx(styles.guide, styles.guideBottomFar)} />
                </div>
              )}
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
      </MarqueeHoverContext.Provider>
    </MarqueeSizerContext.Provider>
  );
}

export const Marquee = {
  Root: MarqueeRoot,
  Mark,
};
