'use client';

import { useEffect } from 'react';

import styles from './ruler.module.scss';

const STEPS = Array.from({ length: 80 }, (_, index) => index * 8);

interface RulerProps {
  open: boolean;
}

export function Ruler({ open }: RulerProps) {
  useEffect(() => {
    document.body.toggleAttribute('data-app-ruler', open);
  }, [open]);

  return (
    <div className={styles.root} aria-hidden={!open}>
      <div className={styles.x}>
        {STEPS.map((step) => <span key={`x-${ step }`} className={styles.stepX}>{step}</span>)}
      </div>
      <div className={styles.y}>
        {STEPS.map((step) => <span key={`y-${ step }`} className={styles.stepY}>{step}</span>)}
      </div>
      <div className={styles.zero} />
    </div>
  );
}
