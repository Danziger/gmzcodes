import {
  NOTCH_BORDER,
  NOTCH_BORDER_COLOR,
  NOTCH_DEPTH,
  NOTCH_VIEWBOX_WIDTH,
} from './notch.constants';
import styles from './notch.module.scss';
import type { NotchProps } from './notch.types';
import { notchCurve, notchPath } from './notch.utils';

/**
 * Shared notch indicator. `notch` comes from `useNotch`.
 * `data-instant` turns off every transition. `data-tracking` turns off only
 * the horizontal snap, so a raise can still animate while the target moves.
 */
export function Notch({
  notch,
  border = NOTCH_BORDER,
  borderColor = NOTCH_BORDER_COLOR,
}: NotchProps) {
  const curve = notchCurve(notch.lean, notch.raised);
  const path = notchPath(notch.lean, notch.raised);

  return (
    <span
      className={styles.notch}
      data-indicator="active"
      data-instant={notch.instant ? 'true' : 'false'}
      data-tracking={notch.tracking ? 'true' : 'false'}
      data-raised={notch.raised ? 'true' : 'false'}
      data-lean={notch.lean > 0 ? 'right' : notch.lean < 0 ? 'left' : 'none'}
      style={{
        transform: `translateX(${ notch.x }px)`,
        width: notch.width,
      }}
      aria-hidden="true"
    >
      <svg
        className={styles.notchShape}
        viewBox={`0 ${ -border } ${ NOTCH_VIEWBOX_WIDTH } ${ NOTCH_DEPTH + border }`}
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
          style={{ d: `path("${ path }")` }}
        />
      </svg>
    </span>
  );
}
