import { NAV_NOTCH_DEPTH, NAV_NOTCH_VIEWBOX_WIDTH, notchCurve, notchPath } from '../../nav.utils';

import styles from './notch.module.scss';
import type { NavNotchProps } from './notch.types';

export function NavNotch({
  notch,
  border,
  borderColor,
}: NavNotchProps) {
  const curve = notchCurve(notch.lean, border);

  return (
    <span
      className={styles.notch}
      data-indicator="active"
      data-instant={notch.instant ? 'true' : 'false'}
      data-lean={notch.lean > 0 ? 'right' : notch.lean < 0 ? 'left' : 'none'}
      style={{
        transform: `translateX(${ notch.x }px)`,
        width: notch.width,
      }}
    >
      <svg
        className={styles.notchShape}
        viewBox={`0 0 ${ NAV_NOTCH_VIEWBOX_WIDTH } ${ NAV_NOTCH_DEPTH + border }`}
        aria-hidden
      >
        {border > 0 ? (
          <path
            className={styles.notchStroke}
            style={{
              d: `path("${ curve }")`,
              stroke: borderColor,
              strokeWidth: border * 2,
            }}
          />
        ) : null}
        <path
          className={styles.notchFill}
          style={{ d: `path("${ notchPath(notch.lean, border) }")` }}
        />
      </svg>
    </span>
  );
}
