import { Logo } from '../logo/logo.component';

import styles from './mark.module.scss';
import type { MarkProps } from './mark.types';

export function Mark({ item, clone }: MarkProps) {
  return (
    <span
      className={styles.mark}
      tabIndex={clone ? -1 : 0}
      aria-label={`${ item.name } · ${ item.caption }`}
    >
      <Logo id={item.id} />
      <span className={styles.caption}>{item.name} · {item.caption}</span>
    </span>
  );
}
