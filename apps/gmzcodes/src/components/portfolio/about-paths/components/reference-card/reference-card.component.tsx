import styles from './reference-card.module.scss';
import type { ReferenceCardProps } from './reference-card.types';

import { Link } from '@/components/common/link/link.component';

export function ReferenceCard({ reference }: ReferenceCardProps) {
  return (
    <figure className={styles.root}>
      <blockquote className={styles.quote}>
        <p>{reference.quote}</p>
      </blockquote>
      <figcaption className={styles.caption}>
        <Link href={reference.linkedInUrl}>{reference.name}</Link>
        <span className={styles.role}>{reference.role}</span>
      </figcaption>
    </figure>
  );
}
