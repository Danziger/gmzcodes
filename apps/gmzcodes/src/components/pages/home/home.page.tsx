'use client';

import { useLayoutEffect, useRef } from 'react';

import styles from './home.module.scss';

import { HAS_CURSOR } from '@/lib/browser.constants';
import appStyles from '@/components/portfolio/app/app.module.scss';
import { Content } from '@/components/portfolio/content/content.component';
import { Footer } from '@/components/portfolio/footer/footer.component';
import type { FooterHandle } from '@/components/portfolio/footer/footer.types';
import { Nav } from '@/components/portfolio/nav/nav.component';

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
      <div className={appStyles.container}>
        <div className={appStyles.screen}>
          <Nav
            onMagic={() => footerRef.current?.magic()}
            onClear={() => footerRef.current?.clear()}
            onDownload={() => footerRef.current?.download()}
            onUpload={(file) => footerRef.current?.upload(file)}
            onMenu={(open) => (open ? footerRef.current?.pause('interact') : footerRef.current?.resume())}
          />
          <Content />
        </div>
        <section className={styles.placeholders} aria-label="Scroll placeholders">
          <div className={styles.placeholder}>Placeholder 1</div>
          <div className={styles.placeholder}>Placeholder 2</div>
          <div className={styles.placeholder}>Placeholder 3</div>
          <div className={styles.placeholder}>Placeholder 4</div>
        </section>
      </div>
      <Footer ref={footerRef} />
    </>
  );
}
