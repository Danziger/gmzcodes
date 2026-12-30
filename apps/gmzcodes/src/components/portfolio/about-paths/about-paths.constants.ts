import type { AboutQuietLink } from './about-paths.types';

import type { HttpsUrlString } from '@/components/common/link/link.types';
import { profile } from '@/data/profile.constants';

export const ABOUT_SECTION_ID = 'about';
export const CV_THUMB_PIXEL_SRC = '/idea-flight/cv/cv-thumb-pixel.png';

export const aboutWritingLinks = [
  { href: '/blog/stack/', label: 'How I pick a stack' },
  { href: '/libs/', label: 'Libs' },
] as const;

export const aboutQuietLinks = [
  { id: 'stackOverflow', href: profile.urls.stackOverflow, label: 'Stack Overflow' },
  { id: 'gitHub', href: profile.urls.gitHub, label: 'GitHub' },
  { id: 'npm', href: profile.urls.npm, label: 'NPM' },
] as const satisfies readonly AboutQuietLink[];

export const linkedInRecommendationsUrl: HttpsUrlString
  = 'https://www.linkedin.com/in/danigamezfranco/details/recommendations/';
