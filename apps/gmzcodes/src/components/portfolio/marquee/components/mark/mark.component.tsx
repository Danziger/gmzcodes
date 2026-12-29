'use client';

import { clsx } from 'clsx';
import { useState } from 'react';

import { useMarqueeHover } from '../../marquee.hooks';
import { Logo } from '../logo/logo.component';
import { Sizer } from '../sizer/sizer.component';

import styles from './mark.module.scss';
import type { MarkProps } from './mark.types';

export function Mark({ data, additionalProps }: MarkProps) {
  const hover = useMarqueeHover();
  const [itemNode, setItemNode] = useState<HTMLLIElement | null>(null);
  const active = hover?.activeNode != null && hover.activeNode === itemNode;

  const activate = () => {
    if (itemNode) hover?.activate(data, itemNode);
  };

  const deactivate = () => {
    if (itemNode) hover?.deactivate(itemNode);
  };

  const pin = () => {
    if (itemNode) hover?.pin(data, itemNode);
  };

  return (
    <li
      ref={setItemNode}
      className={styles.item}
      onPointerEnter={activate}
      onPointerLeave={deactivate}
    >
      <p
        className={clsx(styles.caption, { [styles.captionVisible]: active })}
        aria-hidden="true"
      >
        {data.description}
      </p>
      <span
        className={styles.mark}
        tabIndex={additionalProps.clone ? -1 : 0}
        aria-label={`${ data.name }. ${ data.description }`}
        onFocus={activate}
        onBlur={deactivate}
        onClick={pin}
      >
        <span className={styles.logoWrapper}>
          <Logo id={data.id} />
          <Sizer id={data.id} clone={additionalProps.clone} className={styles.sizer} />
        </span>
      </span>
    </li>
  );
}
