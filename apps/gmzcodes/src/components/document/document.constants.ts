import type { Metadata, Viewport } from 'next';

const title = 'GMZcodes - Dani Gámez Franco';
const description = 'Dani Gámez Franco - Staff Web3 Software Engineer / Architect - '
  + 'Summa Cum Laude Computer Science Engineer - Top 1.5% at StackOverflow - '
  + 'JS, TS, React, Next.js, Node.js, tRPC, Clean Software Architecture';

export const person = {
  '@context': 'http://schema.org',
  '@type': 'Person',
  name: 'Dani Gámez Franco',
  url: 'https://gmzcodes.com',
  jobTitle: 'Staff Web3 Software Engineer / Architect',
  alumniOf: 'Autonomous University of Barcelona',
  gender: 'male',
  image: 'https://s.gravatar.com/avatar/ff1de7f1a325c8005379a310949f7f23?s=512',
  sameAs: [
    'https://www.linkedin.com/in/danigamezfranco',
    'https://stackoverflow.com/users/3723993/danziger',
    'https://github.com/danziger',
    'https://twitter.com/gmzcodes',
  ],
};

// Runs during HTML parse, before first paint. visualViewport is only available in the browser.
export const viewportHeightScript = `
(() => {
  const updateViewportHeight = () => {
    const viewport = window.visualViewport;

    if (!viewport) return;

    document.documentElement.style.setProperty('--viewportHeight', viewport.height + 'px');
  };

  updateViewportHeight();
  window.visualViewport?.addEventListener('resize', updateViewportHeight);
})();
`.trim();

const ogImage = {
  url: 'https://gmzcodes.com/og.png',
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
  metadataBase: new URL('https://gmzcodes.com'),
  title,
  description,
  authors: [{ name: 'Dani Gámez Franco', url: 'https://gmzcodes.com' }],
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
  themeColor: 'white',
};
