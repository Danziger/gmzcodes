'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';

import styles from './home.module.scss';

import { HAS_CURSOR, IS_DESKTOP } from '@/lib/browser.constants';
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
      document.body.removeAttribute('data-app-focus');
    };
  }, []);

  useEffect(() => {
    if (!IS_DESKTOP) return undefined;

    let focusActive = false;
    const disableFocus = () => {
      focusActive = false;
      document.body.removeAttribute('data-app-focus');
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Tab' && !focusActive) {
        focusActive = true;
        document.body.setAttribute('data-app-focus', '');
      } else if (event.key === 'Escape' && focusActive) {
        disableFocus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', disableFocus);
    document.addEventListener('touchstart', disableFocus);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', disableFocus);
      document.removeEventListener('touchstart', disableFocus);
    };
  }, []);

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
