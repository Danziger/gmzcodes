'use client';

import { useLayoutEffect, useRef } from 'react';

import styles from './home.module.scss';

import { HAS_CURSOR } from '@/lib/browser.constants';
import appStyles from '@/components/portfolio/app/app.module.scss';
import { Content } from '@/components/portfolio/content/content.component';
import { Footer } from '@/components/portfolio/footer/footer.component';
import type { FooterHandle } from '@/components/portfolio/footer/footer.types';
import { Marquee } from '@/components/portfolio/marquee/marquee.component';
import { marqueeItems } from '@/components/portfolio/marquee/marquee.constants';
import type { MarqueeItem } from '@/components/portfolio/marquee/marquee.types';
import { Nav } from '@/components/portfolio/nav/nav.component';
import { StackTeaser } from '@/components/portfolio/stack-teaser/stack-teaser.component';

function marqueeItemKey(item: MarqueeItem) {
  return item.id;
}

export function HomePage() {
  const footerRef = useRef<FooterHandle>(null);

  useLayoutEffect(() => {
    if (HAS_CURSOR) document.body.setAttribute('data-app-hover', '');

    return () => {
      document.body.removeAttribute('data-app-hover');
    };
  }, []);

  // TODO: Move nav JsPaint actions to paint area.

  return (
    <>
      <main>
        <div className={appStyles.screen}>
          <div className={appStyles.container}>
            <Nav
              onMagic={() => footerRef.current?.magic()}
              onClear={() => footerRef.current?.clear()}
              onDownload={() => footerRef.current?.download()}
              onUpload={(file) => footerRef.current?.upload(file)}
              onMenu={(open) => (open ? footerRef.current?.pause('interact') : footerRef.current?.resume())}
            />
            <Content />
          </div>
          <Marquee.Root
            aria-label="Companies and products"
            data={marqueeItems}
            itemComponent={Marquee.Mark}
            itemKey={marqueeItemKey}
          />
        </div>
        <div className={styles.sections}>
          <StackTeaser />
        </div>
      </main>
      <Footer ref={footerRef} />
    </>
  );
}
