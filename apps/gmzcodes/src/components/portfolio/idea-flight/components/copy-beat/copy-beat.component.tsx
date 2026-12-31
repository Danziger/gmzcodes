import { clsx } from 'clsx';
import Image from 'next/image';
import type { CSSProperties } from 'react';

import styles from './copy-beat.module.scss';
import type { CopyBeatProps } from './copy-beat.types';

/**
 * The real copy of a step, at the scroll position where the step starts. With
 * the live scene it is only for search engines, screen readers and anchors,
 * because the panel on the stage shows the same words.
 */
export function CopyBeat({ beat, hasStill }: CopyBeatProps) {
  return (
    <article
      className={clsx(styles.root, hasStill && styles.compact)}
      id={beat.id}
      style={{ '--beatLength': `${ beat.length }vh` } as CSSProperties}
    >
      <div className={hasStill ? undefined : 'visuallyHidden'}>
        <h3 className={styles.title}>{beat.title}</h3>
        <p className={styles.body}>{beat.body}</p>
      </div>
      {hasStill && beat.still ? (
        <Image className={styles.still} src={beat.still} width={1040} height={780} alt="" />
      ) : null}
    </article>
  );
}
