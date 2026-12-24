'use client';

import { forwardRef } from 'react';

import { Paint } from './components/paint/paint.component';
import styles from './footer.module.scss';
import type { FooterHandle } from './footer.types';

export const Footer = forwardRef<FooterHandle>(function Footer(_, ref) {
  return (
    <footer className={styles.root}>
      <div className={styles.meta}>
        <p className={styles.copyright}>© {new Date().getFullYear()} Dani Gámez Franco</p>
        <ul className={styles.legal}>
          <li>
            <span className={styles.placeholder}>Legal</span>
          </li>
          <li>
            <span className={styles.placeholder}>Privacy</span>
          </li>
        </ul>
      </div>
      <Paint ref={ref} />
    </footer>
  );
});
