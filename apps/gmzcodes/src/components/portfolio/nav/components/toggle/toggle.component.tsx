import { Dialog } from '@base-ui/react/dialog';
import { clsx } from 'clsx';

import { NAV_MENU_ID, navMenuHandle } from '../../nav.constants';
import navStyles from '../../nav.module.scss';

import styles from './toggle.module.scss';
import type { ToggleProps } from './toggle.types';

export function Toggle({ isOpen, ref }: ToggleProps) {
  return (
    <Dialog.Trigger
      ref={ref}
      handle={navMenuHandle}
      type="button"
      className={clsx(navStyles.item, styles.root)}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      aria-controls={NAV_MENU_ID}
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
    >
      <span className={styles.iconWrapper}>
        <span className={clsx(styles.icon, { [styles.closeIcon]: isOpen })} />
      </span>
    </Dialog.Trigger>
  );
}
