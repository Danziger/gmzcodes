import { clsx } from 'clsx';

import styles from './more.module.scss';
import type { MoreProps } from './more.types';

function moreLabel(isAway: boolean, hasDrawn: boolean) {
  if (isAway && hasDrawn) return 'Continue drawing';

  return 'More';
}

export function More({ isAway, hasDrawn, onClick }: MoreProps) {
  const isResume = isAway && hasDrawn;

  return (
    <button
      type="button"
      className={clsx(styles.root, { [styles.up]: isResume })}
      onClick={onClick}
    >
      <span className={styles.arrow} aria-hidden="true" />
      <span className={styles.label}>{moreLabel(isAway, hasDrawn)}</span>
    </button>
  );
}
