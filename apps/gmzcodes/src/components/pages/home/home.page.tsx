'use client';

import { useRef } from 'react';

import { Hero } from './components/hero/hero.component';
import styles from './home.module.scss';

import { Marquee } from '@/components/portfolio/marquee/marquee.component';
import { marqueeItems } from '@/components/portfolio/marquee/marquee.constants';
import type { MarqueeItem } from '@/components/portfolio/marquee/marquee.types';

function marqueeItemKey(item: MarqueeItem) {
  return item.id;
}

export function HomePage() {
  const restRef = useRef<HTMLDivElement>(null);

  return (
    <main>
      <Hero restRef={restRef} />
      <div ref={restRef} className={styles.rest}>
        <Marquee.Root
          aria-label="Companies and products"
          data={marqueeItems}
          itemComponent={Marquee.Mark}
          itemKey={marqueeItemKey}
        />
      </div>
    </main>
  );
}
