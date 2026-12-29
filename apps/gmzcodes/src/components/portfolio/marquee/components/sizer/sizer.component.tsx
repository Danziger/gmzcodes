'use client';

import { clsx } from 'clsx';
import type { MouseEvent } from 'react';

import { marqueeDevMode } from '../../marquee.constants';
import { useMarqueeSizer } from '../../marquee.hooks';

import styles from './sizer.module.scss';
import type { SizerProps } from './sizer.types';

function stopPin(event: MouseEvent<HTMLButtonElement>) {
  event.stopPropagation();
}

export function Sizer({ id, isClone, className }: SizerProps) {
  const sizer = useMarqueeSizer();

  if (!marqueeDevMode || !sizer) return null;

  const tabIndex = isClone ? -1 : 0;

  return (
    <div className={clsx(styles.root, className)}>
      <button
        type="button"
        className={styles.button}
        tabIndex={tabIndex}
        aria-label="Up"
        onClick={(event) => {
          stopPin(event);
          sizer.nudge(id, -1);
        }}
      >
        ↑
      </button>
      <button
        type="button"
        className={styles.button}
        tabIndex={tabIndex}
        aria-label="Down"
        onClick={(event) => {
          stopPin(event);
          sizer.nudge(id, 1);
        }}
      >
        ↓
      </button>
      <button
        type="button"
        className={styles.button}
        tabIndex={tabIndex}
        aria-label="Increase size"
        onClick={(event) => {
          stopPin(event);
          sizer.resize(id, 1);
        }}
      >
        +
      </button>
      <button
        type="button"
        className={styles.button}
        tabIndex={tabIndex}
        aria-label="Reduce size"
        onClick={(event) => {
          stopPin(event);
          sizer.resize(id, -1);
        }}
      >
        −
      </button>
    </div>
  );
}
