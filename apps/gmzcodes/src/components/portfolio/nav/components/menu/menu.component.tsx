import { Dialog } from '@base-ui/react/dialog';

import { NAV_MENU_ID, navMenuHandle } from '../../nav.constants';

import styles from './menu.module.scss';
import type { MenuProps } from './menu.types';

export function Menu({ isOpen, onOpenChange, children }: MenuProps) {
  return (
    <Dialog.Root
      handle={navMenuHandle}
      open={isOpen}
      onOpenChange={onOpenChange}
    >
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Viewport className={styles.viewport}>
          <Dialog.Popup
            id={NAV_MENU_ID}
            className={styles.popup}
          >
            <Dialog.Title className="visuallyHidden">Menu</Dialog.Title>
            <Dialog.Close className="visuallyHidden">Close menu</Dialog.Close>
            <div className={styles.scroll}>
              {children}
            </div>
          </Dialog.Popup>
        </Dialog.Viewport>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
