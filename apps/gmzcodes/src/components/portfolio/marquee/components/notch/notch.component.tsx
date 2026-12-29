import { clsx } from 'clsx';

import {
  MARQUEE_NOTCH_BORDER,
  MARQUEE_NOTCH_DEPTH,
  MARQUEE_NOTCH_VIEWBOX_WIDTH,
} from './notch.constants';
import styles from './notch.module.scss';
import type { NotchProps } from './notch.types';
import { notchCurve, notchPath } from './notch.utils';

const curve = notchCurve();
const path = notchPath();

export function Notch({ x, visible }: NotchProps) {
  return (
    <span
      className={clsx(styles.notch, visible && styles.visible)}
      style={{ left: x ?? 0 }}
      aria-hidden="true"
    >
      <svg
        className={styles.shape}
        viewBox={`0 0 ${ MARQUEE_NOTCH_VIEWBOX_WIDTH } ${ MARQUEE_NOTCH_DEPTH + MARQUEE_NOTCH_BORDER }`}
      >
        <path
          className={styles.stroke}
          d={curve}
        />
        <path
          className={styles.fill}
          d={path}
        />
      </svg>
    </span>
  );
}
