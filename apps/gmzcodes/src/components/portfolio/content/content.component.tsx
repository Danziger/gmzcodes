'use client';

import { forwardRef } from 'react';

import { CyberLink } from '../cyber-link/cyber-link.component';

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
        <CyberLink href="https://www.linkedin.com/in/danigamezfranco/">LinkedIn</CyberLink>{' '}
        <CyberLink href="https://stackoverflow.com/users/3723993/danziger">Stack&nbsp;Overflow</CyberLink>{' '}
        <CyberLink href="https://github.com/danziger">GitHub</CyberLink>{' '}
        <CyberLink href="https://www.npmjs.com/~danziger">NPM</CyberLink>{' '}
        <CyberLink href="/dani-gamez-franco-cv-2026.02.11.pdf" target="_blank">CV</CyberLink>{' '}
        <CyberLink href="/blog">Blog</CyberLink>{' '}
        <CyberLink href="/libs">Libs</CyberLink>{' '}
      </section>
    </main>
  );
});
