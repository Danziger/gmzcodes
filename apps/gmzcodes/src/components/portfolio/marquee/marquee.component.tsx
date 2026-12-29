'use client';

import { GenericList, type GenericListItemKey } from '@gmzcodes/ui';
import { clsx } from 'clsx';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

import { Mark } from './components/mark/mark.component';
import { Notch } from './components/notch/notch.component';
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
  const rootRef = useRef<HTMLDivElement>(null);
  const [sizing, setSizing] = useState(false);
  const [active, setActive] = useState<MarqueeActive | null>(null);
  const [notchX, setNotchX] = useState(0);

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
    if (!active) return undefined;

    const update = () => {
      const x = measure(active.node);

      setNotchX((current) => (x === current ? current : x));
      setActive((current) => {
        if (!current) return current;

        return x === current.x ? current : { ...current, x };
      });
    };

    update();
    window.addEventListener('resize', update);

    return () => window.removeEventListener('resize', update);
  }, [active, measure]);

  return (
    <MarqueeSizerContext.Provider value={sizer}>
      <MarqueeHoverContext.Provider value={hover}>
        <div
          {...rootProps}
          ref={rootRef}
          className={clsx(styles.root, sizing && styles.sizing, className)}
          onPointerEnter={() => setSizing(true)}
          onPointerLeave={() => setSizing(false)}
        >
          <div className={styles.viewport}>
            <div className={styles.captionBand}>
              <Notch
                x={notchX}
                visible={active != null}
              />
            </div>
            <div className={styles.logoBand}>
              <div className={styles.guides} aria-hidden="true">
                <span className={clsx(styles.guide, styles.guideTopFar)} />
                <span className={clsx(styles.guide, styles.guideTop)} />
                <span className={clsx(styles.guide, styles.guideCenter)} />
                <span className={clsx(styles.guide, styles.guideBottom)} />
                <span className={clsx(styles.guide, styles.guideBottomFar)} />
              </div>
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
