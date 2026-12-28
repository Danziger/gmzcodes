import type { ProfileLink } from './content.types';

import { profile } from '@/data/profile.constants';

export const profileLinks: ProfileLink[] = [
  { id: 'linkedIn', href: profile.urls.linkedIn, label: 'LinkedIn' },
  { id: 'stackOverflow', href: profile.urls.stackOverflow, label: 'Stack Overflow' },
  { id: 'gitHub', href: profile.urls.gitHub, label: 'GitHub' },
  { id: 'npm', href: profile.urls.npm, label: 'NPM' },
  { id: 'cv', href: profile.cvPath, label: 'CV' },
];
