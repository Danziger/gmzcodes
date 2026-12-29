'use client';

import Image from 'next/image';

import { useMarqueeSizer } from '../../marquee.hooks';

import { logoMarks } from './logo.constants';
import styles from './logo.module.scss';
import type { LogoProps } from './logo.types';

export function Logo({ id }: LogoProps) {
  const logo = logoMarks[id];
  const sizer = useMarqueeSizer();
  const size = sizer?.sizes[id] ?? {
    width: logo.width,
    height: logo.height,
    offsetY: logo.offsetY ?? 0,
  };

  return (
    <Image
      className={styles.root}
      src={logo.src}
      width={size.width}
      height={size.height}
      style={{
        width: size.width,
        height: size.height,
        transform: `translateY(${ size.offsetY }px)`,
      }}
      alt=""
      draggable={false}
      data-marquee-logo=""
    />
  );
}
