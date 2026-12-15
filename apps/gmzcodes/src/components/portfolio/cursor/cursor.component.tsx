'use client';

import { clsx } from 'clsx';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';


import linkStyles from '../cyber-link/cyber-link.module.scss';

import styles from './cursor.module.scss';

import { IS_DESKTOP } from '@/lib/browser.constants';

export type CursorMode = 'hidden' | 'interact' | 'paint';

export interface CursorHandle {
  update: (x: number, y: number, label: string) => void;
  setModeForElement: (target: Element | null) => void;
  hide: () => void;
  show: () => void;
  disableNative: () => void;
  enableNative: () => void;
  setMode: (mode: CursorMode) => void;
}

interface CursorProps {
  enabled: boolean;
}

export const Cursor = forwardRef<CursorHandle, CursorProps>(function Cursor({ enabled }, ref) {
  const [transform, setTransform] = useState('translate3d(-128px, -128px, 0)');
  const [label, setLabel] = useState('0, 0');
  const [hidden, setHidden] = useState(!enabled);
  const [interactive, setInteractive] = useState(false);
  const [clickable, setClickable] = useState(false);

  useImperativeHandle(ref, () => ({
    update(x, y, nextLabel) {
      setTransform(`translate3d(${ x }px, ${ y }px, 0)`);
      setLabel(nextLabel);
    },
    setModeForElement(target) {
      if (!target) {
        setClickable(false);

        return;
      }

      const clickableTarget = target.tagName === 'BUTTON'
        || target.tagName === 'A'
        || target.classList.contains(linkStyles.underline);

      setClickable(clickableTarget);
    },
    hide() {
      setHidden(true);
    },
    show() {
      setHidden(false);
    },
    disableNative() {
      document.body.style.pointerEvents = 'none';
    },
    enableNative() {
      document.body.style.pointerEvents = '';
    },
    setMode(mode) {
      if (mode === 'hidden') {
        setHidden(true);

        return;
      }

      setHidden(false);
      setInteractive(mode === 'interact');
    },
  }), []);

  useEffect(() => {
    setHidden(!enabled);
  }, [enabled]);

  useEffect(() => {
    if (!IS_DESKTOP) return undefined;

    const showCursor = () => setHidden(false);
    const hideCursor = (event: MouseEvent) => {
      if (!event.relatedTarget) setHidden(true);
    };

    document.documentElement.addEventListener('mouseenter', showCursor);
    document.documentElement.addEventListener('mouseout', hideCursor);

    return () => {
      document.documentElement.removeEventListener('mouseenter', showCursor);
      document.documentElement.removeEventListener('mouseout', hideCursor);
    };
  }, []);

  return (
    <div
      className={clsx(styles.root, interactive && styles.isInteractive, clickable && styles.isClickable)}
      style={{ transform, display: hidden ? 'none' : undefined }}
    >
      <div className={styles.rulerHorizontalPrimary} />
      <div className={styles.rulerHorizontalSecondary} />
      <div className={styles.rulerVerticalPrimary} />
      <div className={styles.rulerVerticalSecondary} />
      <div className={styles.brush} />
      <div className={styles.position} data-position-label={label} />
    </div>
  );
});
