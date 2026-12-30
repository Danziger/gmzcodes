import { clsx } from 'clsx';
import Image from 'next/image';

import styles from './copy-beat.module.scss';
import type { CopyBeatProps } from './copy-beat.types';

export function CopyBeat({ beat, hasStill, children }: CopyBeatProps) {
  return (
    <article className={clsx(styles.root, beat.isLong && styles.long, hasStill && styles.compact)} id={beat.id}>
      <div className={styles.card}>
        <h3 className={styles.title}>{beat.title}</h3>
        <p className={styles.body}>{beat.body}</p>
        {children}
      </div>
      {hasStill && beat.still ? (
        <Image className={styles.still} src={beat.still} width={1040} height={780} alt="" />
      ) : null}
    </article>
  );
}
