'use client';

import { clsx } from 'clsx';
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react';


import linkStyles from '../cyber-link/cyber-link.module.scss';

import styles from './cursor.module.scss';
import type { CursorHandle, CursorProps } from './cursor.types';

import { IS_DESKTOP } from '@/lib/browser.constants';

export type { CursorHandle, CursorMode } from './cursor.types';

export const Cursor = forwardRef<CursorHandle, CursorProps>(function Cursor({ isEnabled }, ref) {
  const [transform, setTransform] = useState('translate3d(-128px, -128px, 0)');
  const [label, setLabel] = useState('0, 0');
  const [hidden, setHidden] = useState(true);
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
      if (isEnabled) setHidden(false);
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

      if (!isEnabled) {
        setHidden(true);

        return;
      }

      setHidden(false);
      setInteractive(mode === 'interact');
    },
  }), [isEnabled]);

  useEffect(() => {
    if (!isEnabled) setHidden(true);
  }, [isEnabled]);

  useEffect(() => {
    if (!IS_DESKTOP) return undefined;

    const hideCursor = (event: MouseEvent) => {
      if (!event.relatedTarget) setHidden(true);
    };

    document.documentElement.addEventListener('mouseout', hideCursor);

    return () => {
      document.documentElement.removeEventListener('mouseout', hideCursor);
    };
  }, []);

  return (
    <div
      className={clsx(styles.root, { [styles.isInteractive]: interactive, [styles.isClickable]: clickable })}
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
