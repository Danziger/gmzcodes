'use client';

import { useRef } from 'react';

import { Hero } from './components/hero/hero.component';
import styles from './home.module.scss';

import { AboutPaths } from '@/components/portfolio/about-paths/about-paths.component';
import { IdeaFlight } from '@/components/portfolio/idea-flight/idea-flight.component';
import { TRUSTED_SECTION_ID } from '@/components/portfolio/idea-flight/idea-flight.constants';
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
        <IdeaFlight />
        <AboutPaths />
        <Marquee.Root
          id={TRUSTED_SECTION_ID}
          className={styles.marquee}
          aria-label="Companies and products"
          data={marqueeItems}
          itemComponent={Marquee.Mark}
          itemKey={marqueeItemKey}
        />
      </div>
    </main>
  );
}
