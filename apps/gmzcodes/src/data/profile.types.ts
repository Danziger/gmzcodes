import type { HttpsUrlString } from '@/components/common/link/link.types';

export interface ProfileUrls {
  linkedIn: HttpsUrlString;
  stackOverflow: HttpsUrlString;
  gitHub: HttpsUrlString;
  npm: HttpsUrlString;
  twitter: HttpsUrlString;
}

export interface Profile {
  name: string;
  headline: string;
  bio: string;
  cvPath: `/${ string }`;
  siteUrl: HttpsUrlString;
  urls: ProfileUrls;
}
