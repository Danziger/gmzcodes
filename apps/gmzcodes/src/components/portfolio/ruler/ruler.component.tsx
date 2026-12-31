'use client';

import { clsx } from 'clsx';
import { useEffect, useRef, useState } from 'react';

import styles from './ruler.module.scss';
import type { RulerProps, RulerSize } from './ruler.types';

const LABEL_EVERY = 64;

function stepsFor(size: number) {
  const count = Math.max(1, Math.ceil(size / LABEL_EVERY) + 1);

  return Array.from({ length: count }, (_, index) => index * LABEL_EVERY);
}

export function Ruler({ isExpanded }: RulerProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<RulerSize>({ width: 0, height: 0 });

  useEffect(() => {
    const root = rootRef.current;
    const parent = root?.parentElement;

    if (!parent) return undefined;

    const update = () => {
      setSize({ width: parent.clientWidth, height: parent.clientHeight });
    };

    update();

    const observer = new ResizeObserver(update);

    observer.observe(parent);

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={rootRef}
      className={clsx(styles.root, { [styles.expanded]: isExpanded })}
      aria-hidden="true"
    >
      <div className={styles.x}>
        {stepsFor(size.width).map((step) => <span key={`x-${ step }`} className={styles.stepX}>{step}</span>)}
      </div>
      <div className={styles.y}>
        {stepsFor(size.height).map((step) => <span key={`y-${ step }`} className={styles.stepY}>{step}</span>)}
      </div>
      <div className={styles.zero} />
    </div>
  );
}
