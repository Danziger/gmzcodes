'use client';

import './home.module.scss';

import appStyles from '@/components/portfolio/app/app.module.scss';
import { Content } from '@/components/portfolio/content/content.component';
import { Marquee } from '@/components/portfolio/marquee/marquee.component';
import { marqueeItems } from '@/components/portfolio/marquee/marquee.constants';
import type { MarqueeItem } from '@/components/portfolio/marquee/marquee.types';

function marqueeItemKey(item: MarqueeItem) {
  return item.id;
}

export function HomePage() {
  return (
    <main>
      <div className={appStyles.screen}>
        <div className={appStyles.container}>
          <Content />
        </div>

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
