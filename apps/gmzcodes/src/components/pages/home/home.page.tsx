'use client';

import { useLayoutEffect } from 'react';

import './home.module.scss';

import { HAS_CURSOR } from '@/lib/browser.constants';
import appStyles from '@/components/portfolio/app/app.module.scss';
import { Content } from '@/components/portfolio/content/content.component';
import { Footer } from '@/components/portfolio/footer/footer.component';
import { Marquee } from '@/components/portfolio/marquee/marquee.component';
import { marqueeItems } from '@/components/portfolio/marquee/marquee.constants';
import type { MarqueeItem } from '@/components/portfolio/marquee/marquee.types';
import { Nav } from '@/components/portfolio/nav/nav.component';

function marqueeItemKey(item: MarqueeItem) {
  return item.id;
}

export function HomePage() {
  useLayoutEffect(() => {
    if (HAS_CURSOR) document.body.setAttribute('data-app-hover', '');

    return () => {
      document.body.removeAttribute('data-app-hover');
    };
  }, []);

  return (
    <>
      <main>
        <div className={appStyles.screen}>
          <div className={appStyles.container}>
            <Nav />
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
      <Footer />
    </>
  );
}
