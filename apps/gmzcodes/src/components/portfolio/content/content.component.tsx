'use client';

import { forwardRef } from 'react';

import { CyberLink } from '../cyber-link/cyber-link.component';

import styles from './content.module.scss';

import { profile } from '@/data/profile.constants';

export const Content = forwardRef<HTMLElement>(function Content(_, ref) {
  return (
    <header ref={ref} className={styles.root}>
      <h1 className={styles.title}>
        <strong className={styles.name}>{profile.name}</strong>
        <div className={styles.role}>{profile.headline}</div>
      </h1>
      <p className={styles.p}>
        {profile.bio}
      </p>
      <p className={styles.links}>
        <CyberLink href={profile.urls.gitHub}>GitHub</CyberLink>
        {' '}
        <CyberLink href={profile.urls.linkedIn}>LinkedIn</CyberLink>
        {' '}
        <CyberLink href={profile.cvPath}>CV</CyberLink>
        {' '}
        <CyberLink href="/#contact">Email</CyberLink>
      </p>
    </header>
  );
});
