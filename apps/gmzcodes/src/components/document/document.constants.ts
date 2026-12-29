import type { Metadata, Viewport } from 'next';

import { profile, profileDescription } from '@/data/profile.constants';

const title = `GMZcodes - ${ profile.name }`;
const description = profileDescription;

/** Filename stem from Plausible Site settings → Tracking → Site installation. */
export const PLAUSIBLE_SCRIPT_ID = 'pa-pB84e2CLYfmIdwAu09qzB';

/** `sessionStorage` key that blocks a second chunk-load reload within 15 seconds. */
export const CHUNK_LOAD_RECOVERY_STORAGE_KEY = 'gmzcodes.chunk-reload';

export const person = {
  '@context': 'http://schema.org',
  '@type': 'Person',
  name: profile.name,
  url: profile.siteUrl,
  jobTitle: profile.headline,
  alumniOf: 'Autonomous University of Barcelona',
  gender: 'male',
  image: 'https://s.gravatar.com/avatar/ff1de7f1a325c8005379a310949f7f23?s=512',
  sameAs: [
    profile.urls.linkedIn,
    profile.urls.stackOverflow,
    profile.urls.gitHub,
    profile.urls.twitter,
  ],
};

const ogImage = {
  url: `${ profile.siteUrl }/og.png`,
  width: 1200,
  height: 630,
  alt: title,
} as const;

// Partial openGraph replaces the parent object, so each route repeats type and images.
export function routeMetadata(pathname: `/${ string }`, pageTitle?: string): Metadata {
  return {
    ...(pageTitle ? { title: pageTitle } : {}),
    alternates: { canonical: pathname },
    openGraph: {
      type: 'website',
      url: pathname,
      images: [ogImage],
    },
  };
}

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title,
  description,
  authors: [{ name: profile.name, url: profile.siteUrl }],
  manifest: '/manifest.json',
  openGraph: {
    type: 'website',
    images: [ogImage],
  },
  twitter: {
    card: 'summary_large_image',
    images: [ogImage.url],
    creator: '@gmzcodes',
  },
  icons: {
    icon: [
      { url: '/favicon.ico' },
      { url: '/logo/gmzcodes-t-e-32.png', type: 'image/png', sizes: '32x32' },
    ],
    apple: [{ url: '/logo/gmzcodes-s-e-180.png', sizes: '180x180' }],
  },
  verification: {
    google: 'UylIr5AFjfxJObGXbDFnAg_2BC7U0Cz1ymt42TCuYKY',
    other: { 'msvalidate.01': '4ADB0FF9E47FA748DC6A9CAE54DA4302' },
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  interactiveWidget: 'resizes-content',
  themeColor: 'white',
};
