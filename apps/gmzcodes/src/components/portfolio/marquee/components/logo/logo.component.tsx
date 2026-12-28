import Image from 'next/image';

import { logoMarks } from './logo.constants';
import styles from './logo.module.scss';
import type { LogoProps } from './logo.types';

export function Logo({ id }: LogoProps) {
  const logo = logoMarks[id];

  return (
    <Image
      className={styles.root}
      src={logo.src}
      width={logo.width}
      height={28}
      alt=""
    />
  );
}
