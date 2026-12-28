'use client';

import { forwardRef } from 'react';

import { CyberLink } from '../cyber-link/cyber-link.component';

import styles from './content.module.scss';

import { PageHeader } from '@/components/common/page-header/page-header.component';
import { profile } from '@/data/profile.constants';

export const Content = forwardRef<HTMLElement>(function Content(_, ref) {
  return (
    <header ref={ref} className={styles.root}>
      <PageHeader
        variant="hero"
        title={profile.name}
        subtitle={profile.headline}
        description={profile.bio}
      />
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
