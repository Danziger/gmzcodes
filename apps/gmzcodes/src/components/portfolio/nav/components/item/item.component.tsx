import { clsx } from 'clsx';

import linkStyles from '../../../cyber-link/cyber-link.module.scss';
import navStyles from '../../nav.module.scss';

import styles from './item.module.scss';
import type { ItemProps } from './item.types';

import { Link } from '@/components/common/link/link.component';

export function Item({ data, additionalProps }: ItemProps) {
  const menu = additionalProps.hasMenu === true;

  return (
    <li className={clsx(styles.root, { [styles.menuItem]: menu })}>
      <Link
        ref={(node) => {
          additionalProps.setItemRef?.(data.id, node);
        }}
        className={clsx(linkStyles.root, { [styles.menuLink]: menu, [navStyles.item]: !menu })}
        href={data.href}
        aria-current={additionalProps.current === data.id ? 'page' : undefined}
        onClick={additionalProps.onClick}
      >
        {data.label}
      </Link>
    </li>
  );
}
