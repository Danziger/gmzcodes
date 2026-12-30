import type { HttpsUrlString } from '@/components/common/link/link.types';

export interface AboutQuietLink {
  id: string;
  href: HttpsUrlString;
  label: string;
}

export interface AboutWritingLink {
  href: '/blog/stack/' | '/libs/';
  label: string;
}
