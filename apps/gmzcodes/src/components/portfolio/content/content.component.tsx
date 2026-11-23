'use client';

import { forwardRef } from 'react';

import { Link } from '../link/link.component';
import styles from './content.module.scss';

export const Content = forwardRef<HTMLElement>(function Content(_, ref) {
  return (
    <main ref={ref} className={styles.root}>
      <header>
        <h1 className={styles.title}>
          <strong className={styles.name}>Dani Gámez Franco</strong>
          <div className={styles.role}>
            Staff Web3 Software Engineer / Architect,
            Summa Cum Laude Computer Science Engineer,
            Top 1.5% at StackOverflow
          </div>
        </h1>
        <p className={styles.p}>JS, TS, React, Next.js, Node.js, tRPC, Clean Software Architecture</p>
      </header>
      <section className={styles.links}>
        <Link href="https://www.linkedin.com/in/danigamezfranco/" external>LinkedIn</Link>
        <Link href="https://stackoverflow.com/users/3723993/danziger" external>Stack&nbsp;Overflow</Link>
        <Link href="https://github.com/danziger" external>GitHub</Link>
        <Link href="https://www.npmjs.com/~danziger" external>NPM</Link>
        <Link href="/dani-gamez-franco-cv-2026.02.11.pdf" external>CV</Link>
        <Link href="/blog">Blog</Link>
        <Link href="/libs">Libs</Link>
      </section>
    </main>
  );
});
