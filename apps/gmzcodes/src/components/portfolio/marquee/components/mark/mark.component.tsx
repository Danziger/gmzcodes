'use client';

import { clsx } from 'clsx';
import { useRef, useState } from 'react';

import { useMarqueeHover } from '../../marquee.hooks';
import { Logo } from '../logo/logo.component';
import { Sizer } from '../sizer/sizer.component';

import styles from './mark.module.scss';
import type { MarkProps } from './mark.types';

export function Mark({ data, additionalProps }: MarkProps) {
  const hover = useMarqueeHover();
  const pointerFocusRef = useRef(false);
  const [itemNode, setItemNode] = useState<HTMLLIElement | null>(null);
  const active = hover?.activeNode != null && hover.activeNode === itemNode;

  const activate = () => {
    if (itemNode) hover?.activate(data, itemNode);
  };

  const deactivate = () => {
    if (itemNode) hover?.deactivate(itemNode);
  };

  const pin = () => {
    if (!itemNode) return;

    hover?.pin(data, itemNode);
    hover?.reveal(itemNode);
  };

  return (
    <li
      ref={setItemNode}
      className={styles.item}
    >
      <p
        className={clsx(styles.caption, { [styles.captionVisible]: active })}
        aria-hidden="true"
        data-marquee-caption=""
      >
        {data.description}
      </p>
      <button
        className={styles.mark}
        tabIndex={additionalProps.isClone ? -1 : 0}
        aria-label={`${ data.name }. ${ data.description }`}
        onPointerEnter={activate}
        onPointerLeave={deactivate}
        onMouseDown={(event) => {
          pointerFocusRef.current = true;
          event.preventDefault();
          event.currentTarget.focus({ preventScroll: true });
        }}
        onFocus={() => {
          activate();
          if (itemNode && !pointerFocusRef.current) {
            hover?.reveal(itemNode);
          }
        }}
        onBlur={() => {
          pointerFocusRef.current = false;
          deactivate();
        }}
        onClick={(event) => {
          pin();
          if (pointerFocusRef.current) event.currentTarget.blur();
        }}
      >
        <span className={styles.logoWrapper}>
          <Logo id={data.id} />
          <Sizer id={data.id} isClone={additionalProps.isClone} className={styles.sizer} />
        </span>
      </button>
    </li>
  );
}
