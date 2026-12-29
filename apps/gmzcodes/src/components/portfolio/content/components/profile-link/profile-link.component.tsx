import type { GenericListItemProps } from '@gmzcodes/ui';

import type { ProfileLink } from '../../content.types';

import styles from './profile-link.module.scss';
import type { ProfileLinkAdditionalProps } from './profile-link.types';

import { CyberLink } from '@/components/portfolio/cyber-link/cyber-link.component';

export function ProfileLinkItem({
  data,
  index,
  additionalProps,
}: GenericListItemProps<ProfileLink, ProfileLinkAdditionalProps>) {
  const isLast = index === additionalProps.count - 1;

  return (
    <li className={styles.item}>
      <span className="noBreak">
        <CyberLink href={data.href}>{data.label}</CyberLink>
        {isLast
          ? null
          : <span className={styles.separator}>{additionalProps.separator}</span>}
      </span>
      {isLast ? null : <wbr />}
    </li>
  );
}
