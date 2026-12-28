'use client';

import { GenericList } from '@gmzcodes/ui';
import { forwardRef } from 'react';

import { ProfileLinkItem } from './components/profile-link/profile-link.component';
import type { ProfileLinkAdditionalProps } from './components/profile-link/profile-link.types';
import { profileLinks } from './content.constants';
import styles from './content.module.scss';

import { PageHeader } from '@/components/common/page-header/page-header.component';
import { profile } from '@/data/profile.constants';

const profileLinkProps: ProfileLinkAdditionalProps = {
  separator: ' ',
  count: profileLinks.length,
};

function profileLinkKey(item: (typeof profileLinks)[number]) {
  return item.id;
}

export const Content = forwardRef<HTMLElement>(function Content(_, ref) {
  return (
    <header ref={ref} className={styles.root}>
      <PageHeader
        variant="hero"
        title={profile.name}
        subtitle={profile.headline}
        description={(
          <>
            <p>{profile.bio}</p>
            <GenericList
              className={styles.links}
              data={profileLinks}
              itemComponent={ProfileLinkItem}
              itemKey={profileLinkKey}
              additionalProps={profileLinkProps}
            />
          </>
        )}
      />
    </header>
  );
});
