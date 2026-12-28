import { Icon } from '../icon/icon.component';

import styles from './pillar.module.scss';
import type { PillarProps } from './pillar.types';

export function Pillar({ pillar }: PillarProps) {
  return (
    <div className={styles.root}>
      <p className={styles.title}>{pillar.title}</p>
      <ul className={styles.icons}>
        {pillar.icons.map((icon) => (
          <li key={icon}>
            <Icon id={icon} />
          </li>
        ))}
      </ul>
    </div>
  );
}
