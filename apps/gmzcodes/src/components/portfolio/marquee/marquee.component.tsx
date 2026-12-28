import { clsx } from 'clsx';

import { Mark } from './components/mark/mark.component';
import { marqueeItems } from './marquee.constants';
import styles from './marquee.module.scss';

export function Marquee() {
  return (
    <div className={styles.root} aria-label="Companies and products">
      <div className={styles.track}>
        <ul className={styles.list}>
          {marqueeItems.map((item) => (
            <li key={item.name} className={styles.item}>
              <Mark item={item} />
            </li>
          ))}
        </ul>
        <ul className={clsx(styles.list, styles.listClone)} aria-hidden="true">
          {marqueeItems.map((item) => (
            <li key={`clone-${ item.name }`} className={styles.item}>
              <Mark item={item} clone />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
