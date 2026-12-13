'use client';

import { clsx } from 'clsx';
import { useEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react';

import {
  MAX_LINK_EFFECT_WIDTH,
  MAX_RERANDOMIZE_DELAY_INCREMENT,
  MIN_LINK_EFFECT_WIDTH,
  MIN_RERANDOMIZE_DELAY,
} from './cyber-link.constants';
import styles from './cyber-link.module.scss';

import { Link } from '@/components/common/link/link.component';

function randomLinkStyle(): CSSProperties {
  let width1 = Math.round(Math.random() * MAX_LINK_EFFECT_WIDTH);
  let width2 = Math.round(Math.random() * MAX_LINK_EFFECT_WIDTH);
  let width3 = Math.round(Math.random() * MAX_LINK_EFFECT_WIDTH);
  const x1 = Math.round(Math.random() * (100 - width1));
  const x2 = Math.round(Math.random() * (100 - width2));
  const x3 = Math.round(Math.random() * (100 - width3));

  width1 = width1 < MIN_LINK_EFFECT_WIDTH ? 0 : width1;
  width2 = width2 < MIN_LINK_EFFECT_WIDTH ? 0 : width2;
  width3 = width3 < MIN_LINK_EFFECT_WIDTH ? 0 : width3;

  return {
    '--x-1': `${ x1 }%`,
    '--w-1': `${ width1 }%`,
    '--x-2': `${ x2 }%`,
    '--w-2': `${ width2 }%`,
    '--x-3': `${ x3 }%`,
    '--w-3': `${ width3 }%`,
  } as CSSProperties;
}

export function useLinkEffect() {
  const [style, setStyle] = useState<CSSProperties>();
  const timer = useRef<number | undefined>(undefined);

  const stop = () => window.clearTimeout(timer.current);

  const start = () => {
    stop();
    setStyle(randomLinkStyle());

    const tick = () => {
      timer.current = window.setTimeout(() => {
        setStyle(randomLinkStyle());
        tick();
      }, MIN_RERANDOMIZE_DELAY + Math.random() * MAX_RERANDOMIZE_DELAY_INCREMENT);
    };

    tick();
  };

  useEffect(() => stop, []);

  return { style, onMouseEnter: start, onMouseLeave: stop };
}

type CyberLinkProps = Omit<ComponentProps<typeof Link>, 'style' | 'onMouseEnter' | 'onMouseLeave'> & {
  children: ReactNode;
};

export function CyberLink({ href, children, className, ...props }: CyberLinkProps) {
  const effect = useLinkEffect();

  return (
    <Link
      {...props}
      href={href}
      className={clsx(styles.root, className)}
      style={effect.style}
      onMouseEnter={effect.onMouseEnter}
      onMouseLeave={effect.onMouseLeave}
    >
      <span className={styles.underline}>{children}</span>
      <span className={styles.linkEffect} aria-hidden="true">{children}</span>
    </Link>
  );
}
