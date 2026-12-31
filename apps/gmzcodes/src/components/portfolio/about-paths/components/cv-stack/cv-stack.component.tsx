import Image from 'next/image';

import styles from './cv-stack.module.scss';
import type { CvStackProps } from './cv-stack.types';

export function CvStack({ href, thumbSrc }: CvStackProps) {
  return (
    <a className={styles.root} href={href} download>
      <span className={styles.stack} aria-hidden="true">
        <span className={styles.sheetBack} />
        <span className={styles.sheetMid} />
        <span className={styles.sheetFront}>
          <Image
            className={styles.thumb}
            src={thumbSrc}
            alt=""
            width={288}
            height={408}
          />
        </span>
      </span>
      <span className={styles.label}>Download the CV</span>
    </a>
  );
}
